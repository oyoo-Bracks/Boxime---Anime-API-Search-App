import { readApiResponse } from "./readApiResponse";

const NOTES_API_URL = "/api/notes";

export type Note = {
  id: number;
  user_id: number;
  anime_id: number | null;
  content: string;
  created_at: string;
  updated_at: string;
};

export type NotesResponse = Note[];

export type DeleteNoteResponse = {
  message: string;
  note: Note;
};

type ApiMessageResponse = {
  message?: string;
  error?: string;
};

export async function getNotes(): Promise<NotesResponse> {
  const response = await fetch(NOTES_API_URL, {
    method: "GET",
    credentials: "include",
  });

  const result = await readApiResponse<NotesResponse | ApiMessageResponse>(
    response,
  );

  if (!response.ok) {
    const errorResult = result as ApiMessageResponse;
    throw new Error(
      errorResult.error ?? errorResult.message ?? "Could not fetch notes.",
    );
  }

  return result as NotesResponse;
} 

export async function addNote(
  animeId: number | null,
  content: string,
  idempotencyKey: string,
): Promise<Note> {
  const response = await fetch(NOTES_API_URL, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ animeId, content }),
  });

  const result = await readApiResponse<Note | ApiMessageResponse>(response);

  if (!response.ok) {
    const errorResult = result as ApiMessageResponse;
    throw new Error(
      errorResult.error ?? errorResult.message ?? "Could not add note.",
    );
  }


  return result as Note;
}

export async function updateNote(
  noteId: number,
  content: string,
  animeId: number | null,
): Promise<Note> {
  const response = await fetch(`${NOTES_API_URL}/${noteId}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content, animeId }),
  });

  const result = await readApiResponse<Note | ApiMessageResponse>(response);

  if (!response.ok) {
    const errorResult = result as ApiMessageResponse;
    throw new Error(
      errorResult.error ?? errorResult.message ?? "Could not update note.",
    );
  }

  return result as Note;
}

export async function deleteNote(noteId: number): Promise<DeleteNoteResponse> {
  const response = await fetch(`${NOTES_API_URL}/${noteId}`, {
    method: "DELETE",
    credentials: "include",
  });

  const result = await readApiResponse<DeleteNoteResponse | ApiMessageResponse>(
    response,
  );

  if (!response.ok) {
    const errorResult = result as ApiMessageResponse;
    throw new Error(
      errorResult.error ?? errorResult.message ?? "Could not delete note.",
    );
  }

  return result as DeleteNoteResponse;
}
