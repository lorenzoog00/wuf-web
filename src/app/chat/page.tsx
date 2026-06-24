import { ChatWindow } from "@/components/ChatWindow";
import { NavMenu } from "@/components/NavMenu";

export default function ChatPage() {
  return (
    <main className="min-h-screen px-4 pb-6">
      <NavMenu />
      <div className="flex justify-center">
        <ChatWindow />
      </div>
    </main>
  );
}
