import { Header } from "@/components/home/header";
import Footer from "@/components/home/footer";

// The text pages (terms, privacy): the landing page's header and footer
// round a single column of text
export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // .landing scopes the landing page's palette
    <div className="landing min-h-screen w-full pt-4 sm:pt-8 bg-(--landing-bg)">
      <Header intro={false} />
      <main className="px-4 sm:px-6 mt-16 mb-24 sm:mt-24 sm:mb-32">
        {children}
      </main>
      <Footer />
    </div>
  );
}
