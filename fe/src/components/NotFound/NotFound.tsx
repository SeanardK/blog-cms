import { Link } from '@tanstack/react-router';
import { StatusMessage } from '@/components/StatusMessage';

export function NotFound() {
  return (
    <StatusMessage title="That page was not found">
      <Link to="/" className="text-accent underline">
        Read the latest articles
      </Link>
    </StatusMessage>
  );
}
