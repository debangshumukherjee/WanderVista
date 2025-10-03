import prisma from "../lib/prisma.js";
import bcrypt from "bcrypt";
import { processPostsWithExtras } from "../controllers/post.controller.js";
import { sendOtpEmail } from "../lib/emailService.js";

const pendingUpdates = {};

// Generate a 6-digit OTP
const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

export const getUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    res.status(200).json(users);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to get users!" });
  }
};

export const getUser = async (req, res) => {
  const id = req.params.id;
  try {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    res.status(200).json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to get user!" });
  }
};

//Send OTP for Email
export const sendUpdateEmailOtp = async (req, res) => {
  const tokenUserId = req.userId;
  const { firstname, middlename, lastname, username, email, password, avatar } =
    req.body;

  try {
    // Check if the new email or username is already taken by another user
    const existingUser = await prisma.user.findFirst({
      where: {
        AND: [{ NOT: { id: tokenUserId } }, { OR: [{ email }, { username }] }],
      },
    });

    if (existingUser) {
      return res
        .status(400)
        .json({ message: "New username or email is already taken." });
    }

    const otp = generateOtp();
    const expires = Date.now() + 10 * 60 * 1000; // OTP expires in 10 minutes

    let updatedPassword = null;
    if (password) {
      updatedPassword = await bcrypt.hash(password, 10);
    }

    // Store the complete update payload temporarily
    pendingUpdates[tokenUserId] = {
      updateData: {
        firstname,
        middlename,
        lastname,
        username,
        email,
        ...(updatedPassword && { password: updatedPassword }),
        ...(avatar && { avatar }),
      },
      otp,
      expires,
    };

    // Send OTP to the NEW email address
    await sendOtpEmail(email, otp);

    res.status(200).json({
      message:
        "OTP sent to your new email address. Please verify to confirm changes.",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to send update OTP." });
  }
};

//Verify OTP and Finalize User Update
export const verifyAndUpdateUser = async (req, res) => {
  const tokenUserId = req.userId;
  const { otp } = req.body;

  try {
    const pending = pendingUpdates[tokenUserId];

    if (!pending) {
      return res.status(400).json({
        message: "No pending update found or it has expired. Please try again.",
      });
    }

    if (Date.now() > pending.expires) {
      delete pendingUpdates[tokenUserId];
      return res
        .status(400)
        .json({ message: "OTP has expired. Please try again." });
    }

    if (pending.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP." });
    }

    // OTP is correct, perform the update
    const updatedUser = await prisma.user.update({
      where: { id: tokenUserId },
      data: pending.updateData,
    });

    // Clean up
    delete pendingUpdates[tokenUserId];

    const { password, ...userInfo } = updatedUser;
    res.status(200).json(userInfo);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to verify OTP and update user." });
  }
};

export const updateUser = async (req, res) => {
  const id = req.params.id;
  const tokenUserId = req.userId;
  const { password, avatar, ...inputs } = req.body;

  if (id !== tokenUserId) {
    return res.status(403).json({ message: "Not Authorized!" });
  }

  let updatedPassword = null;
  try {
    if (password) {
      updatedPassword = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        ...inputs,
        ...(updatedPassword && { password: updatedPassword }),
        ...(avatar && { avatar }),
      },
    });

    const { password: userPassword, ...rest } = updatedUser;

    res.status(200).json(rest);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to update user!" });
  }
};

// ... imports including crypto ...

export const deleteUser = async (req, res) => {
  const id = req.params.id;
  const tokenUserId = req.userId;

  if (id !== tokenUserId) {
    return res.status(403).json({ message: "Not Authorized!" });
  }

  try {
    await prisma.user.update({
      where: { id },
      data: {
        // Scrub Personal Information
        firstname: "Deleted",
        lastname: "User",
        avatar: "/noavatar.jpg",

        //    Create a unique but invalid email and username to avoid conflicts.
        email: `deleted-${id}@wandervista.local`,
        username: `deleted_user_${id}`,

        //    Replace the password with a random, un-guessable hash.
        //    The user can never log in with this again.
        password: crypto.randomBytes(32).toString("hex"),

        //Invalidate any pending password reset requests.
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });

    // Log the User Out: After the account is anonymized,
    //    clear the authentication cookie from their browser.
    res
      .clearCookie("token")
      .status(200)
      .json({ message: "Account has been successfully deleted." });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to delete user account." });
  }
};

export const savePost = async (req, res) => {
  const postId = req.body.postId;
  const tokenUserId = req.userId;

  try {
    const savedPost = await prisma.savedTravelPost.findUnique({
      where: {
        userId_postId: {
          userId: tokenUserId,
          postId,
        },
      },
    });

    if (savedPost) {
      await prisma.savedTravelPost.delete({
        where: {
          id: savedPost.id,
        },
      });
      res.status(200).json({ message: "Post removed from saved list" });
    } else {
      await prisma.savedTravelPost.create({
        data: {
          userId: tokenUserId,
          postId,
        },
      });
      res.status(200).json({ message: "Post saved" });
    }
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to save post!" });
  }
};

export const getProfilePosts = async (req, res) => {
  const tokenUserId = req.userId;
  try {
    // Get raw post data
    const userPostsRaw = await prisma.travelPost.findMany({
      where: { userId: tokenUserId },
      include: {
        user: true,
        _count: { select: { likes: true, comments: true } },
      },
    });
    const saved = await prisma.savedTravelPost.findMany({
      where: { userId: tokenUserId },
      include: {
        post: {
          include: {
            user: true,
            _count: { select: { likes: true, comments: true } },
          },
        },
      },
    });
    const savedPostsRaw = saved.map((item) => item.post);

    const [userPosts, savedPosts] = await Promise.all([
      processPostsWithExtras(userPostsRaw, tokenUserId),
      processPostsWithExtras(savedPostsRaw, tokenUserId),
    ]);

    res.status(200).json({ userPosts, savedPosts });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to get profile posts!" });
  }
};

export const getNotificationNumber = async (req, res) => {
  const tokenUserId = req.userId;
  try {
    const number = await prisma.chat.count({
      where: {
        userIDs: { hasSome: [tokenUserId] },
        NOT: {
          seenBy: { hasSome: [tokenUserId] },
        },
      },
    });
    res.status(200).json(number);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to get notification number!" });
  }
};
