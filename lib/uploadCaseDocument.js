import { requireSupabase } from "@/lib/supabase";

export async function uploadCaseDocument({
  file,
  caseId,
  description = "",
  proceduralStep = "",
  sharedWithClient = false,
}) {
  if (!file || !caseId) {
    throw new Error("A case and a file are required for document upload.");
  }
  if (!file.type) {
    throw new Error("The selected file does not provide a supported content type.");
  }

  const client = requireSupabase();
  const { data: intent, error: intentError } = await client.functions.invoke(
    "create-document-upload-url",
    {
      body: {
        case_id: caseId,
        filename: file.name,
        content_type: file.type,
        file_size: file.size,
        description,
        procedural_step: proceduralStep,
        shared_with_client: sharedWithClient,
      },
    }
  );
  if (intentError) throw intentError;

  const { error: uploadError } = await client.storage
    .from(intent.bucket)
    .uploadToSignedUrl(intent.path, intent.token, file, {
      contentType: file.type,
      upsert: false,
    });
  if (uploadError) throw uploadError;

  const { data: finalized, error: finalizeError } = await client.functions.invoke(
    "finalize-document-upload",
    { body: { upload_id: intent.upload_id } }
  );
  if (finalizeError) throw finalizeError;
  if (!finalized?.document) {
    throw new Error("Supabase did not return the finalized document record.");
  }
  return finalized.document;
}

export async function getDocumentDownloadUrl(documentId, token) {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke("create-document-download-url", {
    body: { document_id: documentId, ...(token ? { token } : {}) },
  });
  if (error) throw error;
  if (!data?.signed_url) throw new Error("Supabase did not return a document download URL.");
  return data.signed_url;
}

export async function deleteCaseDocument(documentId) {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke("delete-case-document", {
    body: { document_id: documentId },
  });
  if (error) throw error;
  return data;
}
