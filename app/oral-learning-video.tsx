export default function OralLearningVideo({ slug, title, description, file, poster, version }: {
  slug: string;
  title: string;
  description: string;
  file: string;
  poster: string;
  version?: string;
}) {
  const titleId = `${slug}-video-title`;
  const source = `/lessons/${slug}/${file}.mp4${version ? `?v=${encodeURIComponent(version)}` : ""}`;
  return <aside className="oral-learning-video" aria-labelledby={titleId}>
    <div>
      <span className="eyebrow">Lernvideo · 1:30 Min.</span>
      <h2 id={titleId}>{title}</h2>
      <p>{description}</p>
    </div>
    <video controls playsInline preload="none" width={1280} height={720} poster={`/lessons/${slug}/${poster}.jpg`} aria-labelledby={titleId}>
      <source src={source} type="video/mp4" />
      <a href={source}>Video als MP4 öffnen</a>
    </video>
  </aside>;
}
