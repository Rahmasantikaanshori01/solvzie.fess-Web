export function TickerSection() {
  return (
    <div className="ticker" aria-hidden="true">
      <div>
        {Array.from({ length: 4 }, (_, i) => (
          <span key={i}>
            PESAN ANONIM <b>✳</b> CERITA JUJUR <b>✳</b> JADI DIRIMU <b>✳</b>
          </span>
        ))}
      </div>
    </div>
  );
}
