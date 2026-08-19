export function PickupNotification({ message }: { message: string }) {
  if (!message) return null;
  return <div className="pickup-notification" role="status">{message}</div>;
}
