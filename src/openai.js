export async function analyzeImage(file) {
    const API_KEY = "";
  
    const formData = new FormData();
    formData.append("file", file);
  
    const res = await fetch(
        "https://api-inference.huggingface.co/models/Salesforce/blip-image-captioning-base",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${API_KEY}`,
          },
          body: formData,
        }
      );
  
    const data = await res.json();
    return data[0]?.generated_text || "분석 실패";
  }