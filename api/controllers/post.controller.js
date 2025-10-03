import prisma from "../lib/prisma.js";
import jwt from "jsonwebtoken";

// This single function enriches a list of posts with likes, saves, and ratings.
const processPostsWithExtras = async (posts, userId = null) => {
  if (!posts || posts.length === 0) return [];

  const postIds = posts.map((p) => p.id);

  // Use Promise.all to fetch all data concurrently for better performance
  const [ratingAggregates, userLikes, userSaves, userRatings] =
    await Promise.all([
      prisma.rating.groupBy({
        by: ["postId"],
        where: { postId: { in: postIds } },
        _avg: { value: true },
        _count: { value: true },
      }),
      userId
        ? prisma.like.findMany({
            where: { userId, postId: { in: postIds } },
            select: { postId: true },
          })
        : [],
      userId
        ? prisma.savedTravelPost.findMany({
            where: { userId, postId: { in: postIds } },
            select: { postId: true },
          })
        : [],
      userId
        ? prisma.rating.findMany({
            where: { userId, postId: { in: postIds } },
            select: { postId: true, value: true },
          })
        : [],
    ]);

  const ratingMap = new Map(
    ratingAggregates.map((agg) => [
      agg.postId,
      { average: agg._avg.value || 0, count: agg._count.value || 0 },
    ])
  );
  const likedPostIds = new Set(userLikes.map((like) => like.postId));
  const savedPostIds = new Set(userSaves.map((save) => save.postId));
  const userRatingsMap = new Map(userRatings.map((r) => [r.postId, r.value]));

  return posts.map((post) => ({
    ...post,
    likeCount: post._count.likes,
    commentCount: post._count.comments,
    averageRating: ratingMap.get(post.id)?.average || 0,
    ratingCount: ratingMap.get(post.id)?.count || 0,
    isLiked: likedPostIds.has(post.id),
    isSaved: savedPostIds.has(post.id),
    userRating: userRatingsMap.get(post.id) || null,
  }));
};

export const getPosts = async (req, res) => {
  const query = req.query;
  const token = req.cookies?.token;

  try {
    const filter = {
      ...(query.location && {
        location: { contains: query.location, mode: "insensitive" },
      }),
      ...(query.category &&
        query.category !== "any" && { category: query.category }),
    };

    const posts = await prisma.travelPost.findMany({
      where: filter,
      include: {
        user: true,
        _count: {
          select: { likes: true, comments: true },
        },
      },
    });

    const processAndSend = async (userId) => {
      const processedPosts = await processPostsWithExtras(posts, userId);
      res.status(200).json(processedPosts);
    };

    if (token) {
      jwt.verify(token, process.env.JWT_SECRET_KEY, (err, payload) => {
        processAndSend(err ? null : payload.id);
      });
    } else {
      processAndSend(null);
    }
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to get posts" });
  }
};

export const getPost = async (req, res) => {
  const id = req.params.id;
  try {
    const post = await prisma.travelPost.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            username: true,
            avatar: true,
            firstname: true,
            middlename: true,
            lastname: true,
          },
        },
        _count: { select: { comments: true, likes: true } },
      },
    });

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const ratingAggregate = await prisma.rating.aggregate({
      where: { postId: id },
      _avg: { value: true },
      _count: { value: true },
    });

    let fullPostData = {
      ...post,
      commentCount: post._count.comments,
      likeCount: post._count.likes,
      averageRating: ratingAggregate._avg.value || 0,
      ratingCount: ratingAggregate._count.value || 0,
    };

    const token = req.cookies?.token;

    if (token) {
      jwt.verify(token, process.env.JWT_SECRET_KEY, async (err, payload) => {
        if (err) {
          return res.status(200).json({
            ...fullPostData,
            isSaved: false,
            isLiked: false,
            userRating: null,
          });
        }

        const [saved, liked, userRating] = await Promise.all([
          prisma.savedTravelPost.findUnique({
            where: { userId_postId: { postId: id, userId: payload.id } },
          }),
          prisma.like.findUnique({
            where: { userId_postId: { postId: id, userId: payload.id } },
          }),
          prisma.rating.findUnique({
            where: { userId_postId: { postId: id, userId: payload.id } },
          }),
        ]);

        res.status(200).json({
          ...fullPostData,
          isSaved: !!saved,
          isLiked: !!liked,
          userRating: userRating?.value || null,
        });
      });
    } else {
      res.status(200).json({
        ...fullPostData,
        isSaved: false,
        isLiked: false,
        userRating: null,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to get post" });
  }
};

export const ratePost = async (req, res) => {
  const { postId, value } = req.body;
  const tokenUserId = req.userId;

  if (value < 1 || value > 5) {
    return res.status(400).json({ message: "Rating must be between 1 and 5." });
  }

  try {
    await prisma.rating.upsert({
      where: { userId_postId: { userId: tokenUserId, postId: postId } },
      update: { value },
      create: { userId: tokenUserId, postId: postId, value },
    });

    const newRatingAggregate = await prisma.rating.aggregate({
      where: { postId },
      _avg: { value: true },
      _count: { value: true },
    });

    res.status(200).json({
      message: "Rating submitted successfully",
      averageRating: newRatingAggregate._avg.value,
      ratingCount: newRatingAggregate._count.value,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to submit rating." });
  }
};

export const likePost = async (req, res) => {
  const postId = req.body.postId;
  const tokenUserId = req.userId;
  try {
    const existingLike = await prisma.like.findUnique({
      where: { userId_postId: { userId: tokenUserId, postId: postId } },
    });
    if (existingLike) {
      await prisma.like.delete({ where: { id: existingLike.id } });
      res.status(200).json({ message: "Post Unliked" });
    } else {
      await prisma.like.create({
        data: { userId: tokenUserId, postId: postId },
      });
      res.status(200).json({ message: "Post Liked" });
    }
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to update like status" });
  }
};

export const addPost = async (req, res) => {
  const body = req.body;
  const tokenUserId = req.userId;
  try {
    const newPost = await prisma.travelPost.create({
      data: { ...body, userId: tokenUserId },
    });
    res.status(200).json(newPost);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to create post" });
  }
};

export const updatePost = async (req, res) => {
  const id = req.params.id;
  const tokenUserId = req.userId;
  const body = req.body;
  try {
    const post = await prisma.travelPost.findUnique({ where: { id } });
    if (post.userId !== tokenUserId)
      return res.status(403).json({ message: "Not Authorized!" });
    const updatedPost = await prisma.travelPost.update({
      where: { id },
      data: { ...body },
    });
    res.status(200).json(updatedPost);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to update post" });
  }
};

export const deletePost = async (req, res) => {
  const id = req.params.id;
  const tokenUserId = req.userId;
  try {
    const post = await prisma.travelPost.findUnique({ where: { id } });
    if (post.userId !== tokenUserId)
      return res.status(403).json({ message: "Not Authorized!" });
    await prisma.travelPost.delete({ where: { id } });
    res.status(200).json({ message: "Post deleted" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to delete post" });
  }
};

export { processPostsWithExtras };
