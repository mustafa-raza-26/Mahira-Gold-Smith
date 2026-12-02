export async function uploadImage(file) {
  let cloudName = 'ancziuwh';
  let presetName = 'Mahira_Web';
  const fd = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", presetName);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: fd });
  if (!res.ok) throw new Error("Upload failed");
  const { secure_url } = await res.json();
  return secure_url.replace("/upload/", "/upload/f_auto,q_auto,w_900/");
}
