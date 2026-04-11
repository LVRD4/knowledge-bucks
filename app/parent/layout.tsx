import { redirect } from "next/navigation";
import { getAuthUserContext } from "@/lib/auth/session";

export default async function ParentLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const context = await getAuthUserContext();

  if (!context) {
    redirect("/sign-in");
  }

  if (context.role !== "parent") {
    redirect("/");
  }

  return children;
}
