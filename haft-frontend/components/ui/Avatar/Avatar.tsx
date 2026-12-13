type AvatarProps = {
  url: string | null | undefined;
  className?: string;
};

export default function Avatar({ url, className }: AvatarProps) {
  return <img src={url ?? "/avatar.svg"} alt="" className={className} />;
}