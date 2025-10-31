import { Footer, Siderbar, TopMenu } from "@/components";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <main className="min-h-screen">
        <TopMenu />
        <Siderbar />
        <div className="px-0 sm:px-10">
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}
