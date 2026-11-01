import { createFileRoute } from '@tanstack/react-router';
import { BrandMark } from '@/components/BrandMark';

export const Route = createFileRoute('/')({ component: HomePage });

function HomePage() {
  return (
    <main className="p-8">
      <h1>
        <BrandMark />
      </h1>
    </main>
  );
}
