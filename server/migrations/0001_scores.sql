-- Alleen nummers uit het familiepakket, nooit namen of gezichten.
CREATE TABLE scores (
  speler   TEXT    NOT NULL,
  datum    TEXT    NOT NULL,
  kant     TEXT    NOT NULL CHECK (kant IN ('A', 'B', 'V')),
  zaak     TEXT    NOT NULL,
  punten   INTEGER NOT NULL,
  seconden INTEGER NOT NULL,
  hints    INTEGER NOT NULL,
  PRIMARY KEY (speler, datum)
) WITHOUT ROWID;
