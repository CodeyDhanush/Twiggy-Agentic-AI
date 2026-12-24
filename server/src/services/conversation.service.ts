import { AppError } from "../db/errors.js";
import { prisma } from "../db/prisma.js";
import type { AuthenticatedUser } from "../middleware/auth.js";

export async function listConversations(user: AuthenticatedUser) {
  return prisma.conversation.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { messages: true } },
    },
    take: 30,
  });
}

export async function createConversation(user: AuthenticatedUser, title?: string) {
  return prisma.conversation.create({
    data: {
      userId: user.id,
      title: title?.trim().slice(0, 80) || "New Genie Chat",
    },
  });
}

export async function getConversationWithMessages(
  user: AuthenticatedUser,
  conversationId: string
) {
  const conv = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!conv) {
    throw new AppError(404, "CONVERSATION_NOT_FOUND", "Conversation not found.");
  }
  if (conv.userId !== user.id) {
    throw new AppError(403, "FORBIDDEN", "You cannot access another user's conversation.");
  }
  return conv;
}

export async function appendMessage(params: {
  conversationId: string;
  role: "USER" | "ASSISTANT" | "TOOL";
  content: string;
  toolCalls?: unknown;
  metadata?: unknown;
}) {
  const msg = await prisma.message.create({
    data: {
      conversationId: params.conversationId,
      role: params.role,
      content: params.content,
      ...(params.toolCalls !== undefined ? { toolCalls: params.toolCalls as never } : {}),
      ...(params.metadata !== undefined ? { metadata: params.metadata as never } : {}),
    },
  });
  await prisma.conversation.update({
    where: { id: params.conversationId },
    data: { updatedAt: new Date() },
  });
  return msg;
}

export async function deleteConversation(user: AuthenticatedUser, conversationId: string) {
  const conv = await prisma.conversation.findUnique({ where: { id: conversationId } });
  if (!conv) throw new AppError(404, "CONVERSATION_NOT_FOUND", "Conversation not found.");
  if (conv.userId !== user.id) {
    throw new AppError(403, "FORBIDDEN", "You cannot delete another user's conversation.");
  }
  await prisma.conversation.delete({ where: { id: conversationId } });
  return { deleted: true, id: conversationId };
}
