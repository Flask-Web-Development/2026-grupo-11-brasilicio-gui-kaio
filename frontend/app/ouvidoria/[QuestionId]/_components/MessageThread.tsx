import type { CurrentUser } from "@/lib/api/endpoints/auth";
import { toTimestamp } from "@/lib/format";
import { messageAuthor, type QuestionPermissions } from "@/lib/ombudsman";

import type { OmbudsmanMessage, OmbudsmanQuestion } from "@/types/ombudsman";

import MessageItem from "./MessageItem";

type MessageThreadProps = {
  question: OmbudsmanQuestion;
  messages: OmbudsmanMessage[];
  user: CurrentUser | null;
  permissions: QuestionPermissions;
  onSaveQuestion: (content: string) => Promise<void>;
  onSaveMessage: (messageId: string, content: string) => Promise<void>;
};

// conversa: a mensagem que abriu a solicitação e as respostas, da mais antiga para a mais nova
export default function MessageThread({
  question,
  messages,
  user,
  permissions,
  onSaveQuestion,
  onSaveMessage,
}: MessageThreadProps) {
  const { isOwner, hidden, staffReply } = permissions;
  const thread = [...messages].sort(
    (a, b) => toTimestamp(a.created_at) - toTimestamp(b.created_at),
  );

  return (
    <>
      <ul className="space-y-8">
        <MessageItem
          author={messageAuthor(question.user_id, user, question)}
          fromStaff={false}
          createdAt={question.created_at}
          updatedAt={null}
          content={question.content}
          canEdit={isOwner && !hidden}
          onSave={onSaveQuestion}
        />

        {thread.map((m) => (
          <MessageItem
            key={m.ombudsman_message_id}
            author={messageAuthor(m.user_id, user, question)}
            fromStaff={m.user_id !== question.user_id}
            createdAt={m.created_at}
            updatedAt={m.updated_at}
            content={m.content}
            canEdit={m.user_id === user?.username && !hidden}
            onSave={(content) => onSaveMessage(m.ombudsman_message_id, content)}
          />
        ))}
      </ul>

      {thread.length === 0 && (
        <p className="mt-8 text-sm text-slate-500">
          {staffReply
            ? "Nenhuma mensagem ainda."
            : "A equipe ainda não respondeu. A resposta aparece aqui."}
        </p>
      )}
    </>
  );
}
