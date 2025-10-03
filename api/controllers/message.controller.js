import prisma from "../lib/prisma.js";

export const addMessage = async (req, res) => {
  const tokenUserId = req.userId;
  const chatId = req.params.chatId;
  const text = req.body.text;

  try {
    const chat = await prisma.chat.findUnique({
      where: {
        id: chatId,
        userIDs: {
          hasSome: [tokenUserId],
        },
      },
    });

    if (!chat) return res.status(404).json({ message: "Chat not found!" });

    const message = await prisma.message.create({
      data: {
        text,
        chatId,
        userId: tokenUserId,
      },
    });

    await prisma.chat.update({
      where: {
        id: chatId,
      },
      data: {
        seenBy: [tokenUserId],
        lastMessage: text,
      },
    });

    res.status(200).json(message);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to add message!" });
  }
};

export const deleteManyMessages = async (req, res) => {
  const tokenUserId = req.userId;
  const { messageIds } = req.body;

  if (!messageIds || messageIds.length === 0) {
    return res.status(400).json({ message: "No message IDs provided." });
  }

  try {
    const messagesToDelete = await prisma.message.findMany({
      where: {
        id: { in: messageIds },
        userId: tokenUserId,
      },
    });

    if (messagesToDelete.length !== messageIds.length) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete some of these messages." });
    }

    const chatId =
      messagesToDelete.length > 0 ? messagesToDelete[0].chatId : null;

    await prisma.message.deleteMany({
      where: {
        id: { in: messageIds },
      },
    });

    let newLastMessage = "";
    if (chatId) {
      const lastMessageInChat = await prisma.message.findFirst({
        where: {
          chatId: chatId,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      newLastMessage = lastMessageInChat
        ? lastMessageInChat.text
        : "Chat cleared";

      await prisma.chat.update({
        where: {
          id: chatId,
        },
        data: {
          lastMessage: newLastMessage,
        },
      });
    }

    res
      .status(200)
      .json({ message: "Messages deleted successfully", newLastMessage });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to delete messages" });
  }
};
