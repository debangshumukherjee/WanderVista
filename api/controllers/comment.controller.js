import prisma from "../lib/prisma.js";

// --- GET COMMENTS WITH PAGINATION ---
export const getComments = async (req, res) => {
  const postId = req.params.postId;
  const limit = parseInt(req.query.limit) || 3;
  const offset = parseInt(req.query.offset) || 0;

  try {
    const comments = await prisma.comment.findMany({
      where: { postId },
      take: limit,
      skip: offset,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            firstname: true,
            lastname: true,
          },
        },
      },
    });

    const total = await prisma.comment.count({
      where: { postId },
    });

    res.status(200).json({ comments, total });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to get comments!" });
  }
};

// --- ADD A NEW COMMENT ---
export const addComment = async (req, res) => {
  const tokenUserId = req.userId;
  const postId = req.params.postId;
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ message: "Comment text cannot be empty!" });
  }

  try {
    const newComment = await prisma.comment.create({
      data: {
        text,
        postId,
        userId: tokenUserId,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            firstname: true,
            lastname: true,
          },
        },
      },
    });
    res.status(200).json(newComment);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to add comment!" });
  }
};

// --- DELETE A COMMENT ---
export const deleteComment = async (req, res) => {
  const tokenUserId = req.userId;
  const commentId = req.params.commentId;

  try {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      return res.status(404).json({ message: "Comment not found!" });
    }

    if (comment.userId !== tokenUserId) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this comment!" });
    }

    await prisma.comment.delete({
      where: { id: commentId },
    });

    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to delete comment!" });
  }
};
