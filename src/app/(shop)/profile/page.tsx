import { auth } from "@/auth.config"
import { Title } from "@/components"
import { redirect } from "next/navigation";

export default async function ProfilePage() {
	const session = await auth()
	console.log('profile: ', session?.user)
	if (!session?.user) {
		//todo: redirect('/auth/login?returnTo=/perfil');
		redirect('/')
	}

	return (
		<div>
			<Title title={"Perfil de Usuario"} />
			<pre>
				{
					JSON.stringify(session?.user, null, 2)
				}
			</pre>
		</div>
	)
}
