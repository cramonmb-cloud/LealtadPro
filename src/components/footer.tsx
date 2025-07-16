import { SocialLinks } from './social-links';

export function Footer() {
  return (
    <footer className="py-6 mt-12 border-t border-primary/10">
      <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 px-4">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} Fidelidad App. All rights reserved.
        </p>
        <SocialLinks />
      </div>
    </footer>
  );
}
