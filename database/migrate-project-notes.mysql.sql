CREATE TABLE IF NOT EXISTS project_notes (
  project_id INT NOT NULL,
  note_id INT NOT NULL,
  position INT NOT NULL,
  PRIMARY KEY (project_id, note_id),
  INDEX idx_project_notes_note (note_id),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
) ENGINE=InnoDB;
