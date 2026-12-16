export default function Card({ title, text, image, imageAlt = '', badge }) {
  return (
    <article className="info-card">
      {image && (
        <div className="info-card-media">
          <img className="info-card-image" src={image} alt={imageAlt} />
        </div>
      )}
      <div className="info-card-body">
        <div className="info-card-header">
          <h2 className="info-card-title">{title}</h2>
          {badge && <span className="pill pill-blue">{badge}</span>}
        </div>
        <p className="info-card-text">{text}</p>
      </div>
    </article>
  );
}