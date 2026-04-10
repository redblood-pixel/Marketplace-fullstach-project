import os
import requests
from dotenv import load_dotenv
import json

load_dotenv()

image_generation_url = os.getenv("IMAGE_GENERATION_URL")
chat_url = os.getenv("CHAT_URL")
token = os.getenv("TOKEN")

def generate_product_preview(seller_name: str, seller_description: str, category: str, product_name: str, product_description_generated: str):

    # Промпт на английском для лучшего качества генерации
    prompt = f"""
    Professional product photography of a {product_name}.
    Context: Sold by '{seller_name}', a store known for: {seller_description}.
    Category: {category}.
    Product description from anothor ai model: {product_description_generated}.

    Style requirements:
    - High resolution, studio lighting, sharp focus.
    - Clean background (white or soft gradient) suitable for e-commerce thumbnail.
    - The item should be centered and clearly visible.
    - No text, watermarks, or logos on the image itself.
    - Realistic texture and materials.
    """

    payload = {
        "model": "dall-e-3",
        "prompt": prompt,
        "n": 1,
        "size": "1024x1024", # ?
        "quality": "standard"
    }
    headers = {
        "authorization": f"OAuth {token}",
        "content-type": "application/json"
    }

    response = requests.post(image_generation_url, json=payload, headers=headers, verify=False)

    try:
        response_json = response.json()
        url = response_json['response']['data'][0]['url']
    except:
        print(response.status_code, response.text)


    return url


def generate_product(seller_name: str, seller_description: str, category: str):

    system_prompt = """
    You are an expert e-commerce product manager and copywriter.
    Your task is to create a realistic product card for a specific online store.

    IMPORTANT: Output ONLY valid JSON. Do not include markdown formatting (like ```json).
    The JSON must contain these exact keys:
    - "name": Short, catchy product title (in Russian).
    - "description": Detailed marketing description (2-3 sentences, in Russian), highlighting benefits.
    - "specs": Object with key-value pairs for characteristics (e.g., {"color": "black", "material": "leather", "size": "42"}). Use Russian keys and values.
    - "image_prompt_en": A short English phrase describing the visual appearance of this specific item for image generation (e.g., "black leather running shoes with white sole").
    - "price": Integer price in Rubles, realistic for the category and brand positioning.
    """

    user_prompt = f"""
    Create a product card for the store: "{seller_name}".
    Store description: "{seller_description}".
    Target Category: "{category}".

    The product must fit the store's style and price range.
    If the store is premium, make the product expensive and high-quality. If it's a discounter, make it budget-friendly.
    Ensure the 'image_prompt_en' is very specific about colors and shapes.
    """

    payload = {
        "model": "gpt-4o-mini",
        "messages": [
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": user_prompt
            }
        ],
        "temperature": 0.7,
        "response_format": { "type": "json_object" }
    }

    headers = {
        "authorization": f"OAuth {token}",
        "content-type": "application/json"
    }

    response = requests.post(chat_url, json=payload, headers=headers, verify=False)

    product_content = response.json()['response']['choices'][0]['message']['content']
    json_data = json.loads(product_content)

    return json_data
