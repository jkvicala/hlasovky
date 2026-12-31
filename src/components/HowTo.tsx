/** Návod na prázdné stránce. */
export function HowTo() {
  return (
    <section className="howto">
      <h2>Jak na to</h2>
      <dl>
        <dt>Android</dt>
        <dd>Přidej si appku na plochu. Ve WhatsAppu pak podrž hlasovku, dej Sdílet a vyber Hlasovky.</dd>
        <dt>iPhone</dt>
        <dd>Hlasovku si přes Sdílet ulož do Souborů a tady ji vyber.</dd>
      </dl>
      <p>Při první hlasovce se stahuje model, buď na Wi-Fi. Potom appka funguje i bez internetu.</p>
    </section>
  )
}
