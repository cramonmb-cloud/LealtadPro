
import { Facebook, Twitter, Instagram } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { GeneralSettings } from '@/services/settingsService';

type SocialLinksProps = {
  settings: Pick<GeneralSettings, 'facebookUrl' | 'twitterUrl' | 'instagramUrl'>;
};

export function SocialLinks({ settings }: SocialLinksProps) {
  const hasLinks = settings.facebookUrl || settings.twitterUrl || settings.instagramUrl;

  if (!hasLinks) {
    return null;
  }

  return (
    <div className="flex items-center gap-1">
      {settings.facebookUrl && (
        <Button variant="ghost" size="icon" asChild>
          <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
            <Facebook className="h-5 w-5" />
          </a>
        </Button>
      )}
      {settings.twitterUrl && (
        <Button variant="ghost" size="icon" asChild>
          <a href={settings.twitterUrl} target="_blank" rel="noopener noreferrer" aria-label="Twitter">
            <Twitter className="h-5 w-5" />
          </a>
        </Button>
      )}
      {settings.instagramUrl && (
        <Button variant="ghost" size="icon" asChild>
          <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <Instagram className="h-5 w-5" />
          </a>
        </Button>
      )}
    </div>
  );
}
