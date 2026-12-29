// ABSICHTLICH FEHLERHAFT, siehe Aufgabe 1
export function Termin({ termin, senden }) {
  return (
    <>
      <div className="btn" onClick={senden}>OK</div>
      <input placeholder="Name" />
      <p style={{ color: "#bbb" }}>Fehler!</p>
      <div dangerouslySetInnerHTML={{ __html: termin.notiz }} />
      <img src="/fotos/tisch.jpg" />            {/* 5 MB */}
    </>
  );
}
