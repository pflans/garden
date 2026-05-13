'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sprout } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Field } from '@/components/ui/Input';
import { Chip } from '@/components/ui/Chip';
import { PlantIllustration } from '@/components/PlantIllustration';
import { currentSeason } from '@/lib/utils/season';
import {
  SetupOrJumpPrompt,
  getSavedIntent,
  saveIntent,
} from '@/components/SetupOrJumpPrompt';

export default function HomePage() {
  const [name, setName] = useState('');
  const [showPrompt, setShowPrompt] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [pendingGardenId, setPendingGardenId] = useState<string | null>(null);
  const router = useRouter();
  const recent = trpc.gardens.listRecent.useQuery();

  const createGarden = trpc.gardens.create.useMutation({
    onSuccess: (garden) => {
      const saved = getSavedIntent();
      if (saved) {
        router.push(saved === 'setup' ? `/garden/${garden.id}?setup=1` : `/garden/${garden.id}`);
      } else {
        setPendingGardenId(garden.id);
        setShowPrompt(true);
      }
    },
  });

  function handleChoose(intent: 'setup' | 'jump') {
    saveIntent(intent);
    setShowPrompt(false);
    if (pendingGardenId) {
      router.push(intent === 'setup' ? `/garden/${pendingGardenId}?setup=1` : `/garden/${pendingGardenId}`);
    }
  }

  const hasGardens = (recent.data?.length ?? 0) > 0;
  const primary = recent.data?.[0];

  const recentPlants = trpc.gardenPlants.listByGardenAndSeason.useQuery(
    { gardenId: primary?.id ?? '', seasonYear: currentSeason() },
    { enabled: !!primary },
  );

  return (
    <main className="min-h-screen bg-paper">
      <div className="max-w-md mx-auto px-5 py-10">
        <div className="text-[11px] uppercase tracking-[0.18em] font-semibold text-sage mb-2">
          Garden tracker
        </div>

        {hasGardens && primary ? (
          <>
            <h1 className="font-serif font-medium text-[36px] leading-[1.05] tracking-tight text-ink mb-1">
              {primary.name}
            </h1>
            <p className="text-[13px] text-muted mb-5">
              Started {new Date(primary.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
            </p>
            <Button
              variant="primary"
              className="w-full mb-8"
              onClick={() => router.push(`/garden/${primary.id}`)}
            >
              Open garden
            </Button>

            {(recentPlants.data?.length ?? 0) > 0 && (
              <div className="mb-6">
                <div className="text-[11px] uppercase tracking-[0.18em] font-semibold text-sage mb-2.5">
                  In the bed now
                </div>
                <Card soft className="py-2 px-4">
                  {recentPlants.data!.slice(0, 5).map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 py-2.5 border-b border-dashed border-border-subtle last:border-0"
                    >
                      <PlantIllustration slug={p.illustrationSlug} emoji={p.emoji} size={32} />
                      <div className="flex-1 min-w-0">
                        <div className="font-serif text-[15px] text-ink truncate">{p.name}</div>
                        {p.variety && (
                          <div className="text-[11px] text-muted truncate">{p.variety}</div>
                        )}
                      </div>
                      <Chip tone="sage">{p.seasonYear}</Chip>
                    </div>
                  ))}
                </Card>
              </div>
            )}

            {recent.data!.length > 1 && (
              <div>
                <div className="text-[11px] uppercase tracking-[0.18em] font-semibold text-sage mb-2.5">
                  Other gardens
                </div>
                <Card soft className="py-2 px-4">
                  {recent.data!.slice(1).map((g) => (
                    <button
                      key={g.id}
                      onClick={() => router.push(`/garden/${g.id}`)}
                      className="flex items-center justify-between w-full py-2.5 border-b border-dashed border-border-subtle last:border-0"
                    >
                      <span className="font-serif text-[15px] text-ink">{g.name}</span>
                      <Chip tone="neutral">
                        {new Date(g.createdAt).getFullYear()}
                      </Chip>
                    </button>
                  ))}
                </Card>
              </div>
            )}

            <button
              onClick={() => setShowCreate(true)}
              className="block mt-6 text-center w-full text-[13px] text-sage-deep font-semibold"
            >
              + Start another garden
            </button>
          </>
        ) : (
          <div className="text-center mb-6">
            <Sprout size={56} className="text-sage mx-auto mb-3" />
            <h1 className="font-serif font-medium text-[32px] leading-tight text-ink mb-1">
              Start your garden
            </h1>
            <p className="text-[14px] text-ink-2 mb-6">
              Plan beds, track plants, remember what grows.
            </p>
          </div>
        )}

        {(!hasGardens || showCreate) && (
          <Card>
            <Field label="Garden name" hint="A short name you'll recognize.">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Backyard garden"
                onKeyDown={(e) => e.key === 'Enter' && name.trim() && createGarden.mutate({ name })}
              />
            </Field>
            <Button
              variant="primary"
              className="w-full mt-4"
              disabled={createGarden.isPending || !name.trim()}
              onClick={() => createGarden.mutate({ name })}
            >
              {createGarden.isPending ? 'Creating…' : 'Create garden'}
            </Button>
            {createGarden.isError && (
              <p className="text-[13px] text-danger mt-2">Failed to create garden.</p>
            )}
          </Card>
        )}
      </div>

      {showPrompt && <SetupOrJumpPrompt onChoose={handleChoose} />}
    </main>
  );
}
