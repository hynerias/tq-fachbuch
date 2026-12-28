-- Funktion, Prozedur und Trigger aus Kapitel 23. Einspielen nach backbuch.sql.
CREATE FUNCTION wie_immer(p_kunde integer, p_abholung date) RETURNS integer
LANGUAGE plpgsql AS $$
DECLARE
  v_alt integer;
  v_neu integer;
BEGIN
  SELECT bestellung_id INTO v_alt FROM bestellung
  WHERE kunde_id = p_kunde AND status <> 'storniert'
  ORDER BY bestellt_am DESC LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Kunde % hat noch nie bestellt', p_kunde
      USING HINT = 'Bitte einmal richtig fragen.';
  END IF;
  INSERT INTO bestellung (kunde_id, filiale_id, abholung, bemerkung)
    SELECT kunde_id, filiale_id, p_abholung, 'wie immer' FROM bestellung
    WHERE bestellung_id = v_alt
    RETURNING bestellung_id INTO v_neu;
  INSERT INTO bestellposition (bestellung_id, position, produkt_id, menge, einzelpreis)
    SELECT v_neu, bp.position, bp.produkt_id, bp.menge, p.preis
    FROM bestellposition bp JOIN produkt p USING (produkt_id)
    WHERE bp.bestellung_id = v_alt;
  RETURN v_neu;
END $$;

CREATE PROCEDURE tagesabschluss(p_tag date, INOUT p_anzahl integer DEFAULT 0)
LANGUAGE plpgsql AS $$
BEGIN
  UPDATE bestellung SET status = 'abgeholt'
  WHERE status = 'gebacken' AND abholung <= p_tag;
  GET DIAGNOSTICS p_anzahl = ROW_COUNT;
END $$;

CREATE TABLE preis_protokoll (
  protokoll_id  bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  produkt_id    integer NOT NULL,
  alt           numeric(8,2) NOT NULL,
  neu           numeric(8,2) NOT NULL,
  person        text NOT NULL,
  konto         text NOT NULL DEFAULT session_user,
  am            timestamptz NOT NULL DEFAULT now()
);
CREATE FUNCTION preis_protokollieren() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  INSERT INTO preis_protokoll (produkt_id, alt, neu, person)
  VALUES (NEW.produkt_id, OLD.preis, NEW.preis,
          coalesce(nullif(current_setting('app.person', true), ''), 'unbekannt'));
  RETURN NULL;
END $$;
CREATE TRIGGER trg_preis_protokoll
AFTER UPDATE OF preis ON produkt FOR EACH ROW
WHEN (OLD.preis IS DISTINCT FROM NEW.preis)
EXECUTE FUNCTION preis_protokollieren();
