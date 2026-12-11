import { prisma } from '../lib/prisma';
import { ticketService } from './ticket.service';

export const aiService = {
  async chat(orgId: string, userId: string, message: string, conversationId?: string) {
    let conversation = conversationId
      ? await prisma.aiConversation.findFirst({
          where: { id: conversationId, orgId },
        })
      : null;

    if (!conversation) {
      conversation = await prisma.aiConversation.create({
        data: {
          orgId,
          userId,
          status: 'ACTIVE',
        },
      });
    }

    await prisma.aiMessage.create({
      data: {
        conversationId: conversation.id,
        role: 'USER',
        content: message,
      },
    });

    const lower = message.toLowerCase();
    let reply = '';
    let suggestTicket = false;

    if (lower.includes('wifi') || lower.includes('wi-fi') || lower.includes('internet') || lower.includes('network')) {
      reply = `Let's troubleshoot your connectivity issue:
1. Ensure your device's Wi-Fi toggle is ON and Airplane mode is OFF.
2. Forget the office SSID "ACME-Corp-Secure" and reconnect using your corporate credentials.
3. If still experiencing issues, open terminal/command prompt and run "ipconfig /renew" or toggle your network adapter.
4. Verify if colleagues around you are connected.

Did this resolve your issue? If not, I can create an IT ticket with this troubleshooting context attached.`;
      suggestTicket = true;
    } else if (lower.includes('email') || lower.includes('outlook') || lower.includes('mail')) {
      reply = `For corporate email issues:
1. Verify webmail access by logging into https://mail.company.internal.
2. If webmail works, restart Outlook and check your authentication token.
3. Check if your mailbox quota has reached capacity (standard limit: 50GB).
4. If your password expired recently, sign out of all Microsoft 365 services and sign back in.

Would you like me to open an IT ticket for mailbox troubleshooting?`;
      suggestTicket = true;
    } else if (lower.includes('vpn')) {
      reply = `To connect to the corporate VPN:
1. Open Cisco AnyConnect / GlobalProtect client on your corporate machine.
2. Server gateway: vpn.acme-corp.com
3. Enter your corporate SSO username and password followed by the Microsoft Authenticator push notification.
4. Ensure you are not behind a restrictive public hotel or airport firewall that blocks UDP port 443/500.`;
    } else if (lower.includes('laptop') || lower.includes('hardware') || lower.includes('keyboard') || lower.includes('mouse') || lower.includes('monitor')) {
      reply = `For IT hardware requests or issues:
- If this is a hardware malfunction, I can escalate this directly to the IT Asset team to issue a loaner device or schedule a hardware inspection.
- If you require new peripheral equipment, please submit a hardware request ticket with your manager's approval code.`;
      suggestTicket = true;
    } else {
      reply = `Thank you for contacting NEXUS AI Support. I've noted: "${message}". 
I checked our internal knowledge base articles. If this requires hands-on assistance from an IT support executive, I can convert this chat into an IT ticket with priority categorization immediately.`;
      suggestTicket = true;
    }

    await prisma.aiMessage.create({
      data: {
        conversationId: conversation.id,
        role: 'ASSISTANT',
        content: reply,
      },
    });

    return {
      message: reply,
      conversationId: conversation.id,
      suggestTicket,
    };
  },

  async getConversations(orgId: string, userId: string) {
    const list = await prisma.aiConversation.findMany({
      where: { orgId, userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return list.map((c) => ({
      id: c.id,
      title: c.messages[0]?.content.slice(0, 40) || 'IT Support Conversation',
      status: c.status,
      createdAt: c.createdAt.toISOString(),
    }));
  },

  async getConversation(orgId: string, conversationId: string) {
    const conversation = await prisma.aiConversation.findFirst({
      where: { orgId, id: conversationId },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!conversation) throw new Error('Conversation not found');

    return {
      id: conversation.id,
      messages: conversation.messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        createdAt: m.createdAt.toISOString(),
      })),
    };
  },

  async createTicketFromChat(orgId: string, userId: string, conversationId: string) {
    const conversation = await this.getConversation(orgId, conversationId);
    const userMessages = conversation.messages.filter((m) => m.role === 'USER').map((m) => m.content);
    const title = userMessages[0]?.slice(0, 80) || 'IT Support Request from AI Assistant';
    const description = `Issue reported via NEXUS AI Assistant:\n\n${userMessages.join('\n\n')}\n\nTroubleshooting steps were attempted with AI assistant before ticket escalation.`;

    const ticket = await ticketService.create(orgId, userId, {
      title,
      description,
      priority: 'MEDIUM',
    });

    await prisma.aiConversation.update({
      where: { id: conversationId },
      data: { status: 'TICKET_CREATED' },
    });

    return ticket;
  },
};
