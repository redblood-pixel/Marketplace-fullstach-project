from transformers import AutoProcessor, AutoModel
from PIL import Image
import torch
import requests
from io import BytesIO
import logging
import numpy as np

logger = logging.getLogger(__name__)

class SigLIPService:
    def __init__(self):
        self.model = None
        self.processor = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        import os
        self.cache_dir = os.getenv("TRANSFORMERS_CACHE", ".cache/huggingface")

    def load_model(self):
        if self.model is None:
            model_name = "google/siglip-base-patch16-224"
            logger.info(f"Loading model {model_name} on {self.device}...")

            self.processor = AutoProcessor.from_pretrained(
                model_name,
                cache_dir=self.cache_dir,
                local_files_only=False
            )
            self.model = AutoModel.from_pretrained(
                model_name,
                cache_dir=self.cache_dir,
                local_files_only=False
            )
            self.model.to(self.device)
            self.model.eval()
            logger.info("Model loaded successfully.")

    def get_card_embedding(self, image_url: str, texts: list[str], alpha=0.5) -> list[float]:
        if self.model is None:
            self.load_model()

        try:
            response = requests.get(image_url, timeout=10)
            response.raise_for_status()
            image = Image.open(BytesIO(response.content)).convert("RGB")

            inputs = self.processor(
                images=[image],
                text=texts,
                padding="max_length",
                truncation=True,
                return_tensors="pt",
            ).to(self.device)

            with torch.no_grad():
                outputs = self.model(**inputs)

            img_emb = outputs.image_embeds[0]
            txt_embs = outputs.text_embeds
            txt_emb_mean = torch.mean(txt_embs, dim=0)

            img_emb_norm = torch.nn.functional.normalize(img_emb, p=2, dim=0)
            txt_emb_norm = torch.nn.functional.normalize(txt_emb_mean, p=2, dim=0)

            final_embedding = (alpha * img_emb_norm) + ((1 - alpha) * txt_emb_norm)
            final_embedding = torch.nn.functional.normalize(final_embedding, p=2, dim=0)

            return final_embedding.cpu().numpy().tolist()

        except Exception as e:
            logger.error(f"Error generating image embedding: {e}")
            raise e

ml_service = SigLIPService()
