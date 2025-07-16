import { Facebook, Twitter, Instagram } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function SocialLinks() {
  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon" asChild>
        <a href="#" aria-label="Facebook">
          <Facebook className="h-5 w-5" />
        </a>
      </Button>
      <Button variant="ghost" size="icon" asChild>
        <a href="#" aria-label="Twitter">
          <Twitter className="h-5 w-5" />
        </a>
      </Button>
      <Button variant="ghost" size="icon" asChild>
        <a href="#" aria-label="Instagram">
          <Instagram className="h-5 w-5" />
        </a>
      </Button>
    </div>
  );
}
