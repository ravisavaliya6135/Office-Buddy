import { redirect } from "next/navigation";
import { ProfileSettings } from "@/components/profile-settings";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Profile settings" };

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profile");
  return <main className="shell py-10 sm:py-14"><ProfileSettings initial={{ id:user.id,firstName:user.firstName,lastName:user.lastName,email:user.email,phone:user.phone,homeArea:user.homeArea,workArea:user.workArea,occupation:user.occupation,bio:user.bio,whatsappEnabled:user.whatsappEnabled,avatarColor:user.avatarColor }} /></main>;
}
