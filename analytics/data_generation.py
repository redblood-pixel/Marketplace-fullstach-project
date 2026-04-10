import json
import requests
import os
from pathlib import Path
from enum import Enum
from io import BytesIO

from helpers import generate_product, generate_product_preview


OUTPUT_DIR = "dataset"
IMAGES_DIR = Path(OUTPUT_DIR) / "images"
IMAGES_DIR.mkdir(parents=True, exist_ok=True)

class Category(Enum):

    clothes = "Одежда"
    home = "Всё для дома"
    sports = "Всё для спорта"
    electronics = "Электроника"
    shoes = "Обувь"
    chancellery = "Канцелярия"
    education = "Образование"
    traveling = "Путешествие"
    food_growing = "Всё для огорода"
    accessories = "Аксессуары"
    cosmetic = "Косметика"
    kids = "Всё для детей"
    hygiene = "Всё для гигиены"
    auto = "Автотовары"
    pets = "Всё для животных"
    jewelry = "Ювелирные изделия"
    music = "Музыкальные инструменты"


class Seller:

    def __init__(self, description: str, categories: list[Category]):
        self.description = description
        self.categories = categories
        self._seller_id = None

    @property
    def seller_id(self):
        return self._seller_id

    @seller_id.setter
    def seller_id(self, sid):
        self._seller_id = sid

sellers = {
    "Royal Denver": Seller(
        description="Магазин изготовляет утончённые предметы одежды в стиле английской классики. Наиболее популярные направления: классическая обувь, фирменные пальто и трости",
        categories=[Category.shoes, Category.clothes, Category.accessories],
    ),
    "hit the ground": Seller(
        description="Спортивная одежда, обувь и инвентарь",
        categories=[Category.clothes, Category.shoes, Category.sports],
    ),
    "Pear": Seller(
        description="Фирменный революционный бренд гаджетов, с неповторимым стилем и особенными процессорами",
        categories=[Category.electronics],
    ),
    "Sadovod": Seller(
        description="Большой маркет для обустройства своего загородного дома и связи с природой",
        categories=[Category.home, Category.food_growing, Category.traveling],
    ),
    "Ghashan": Seller(
        description="Все товары по выгодной цене, ну не сказка ли? ",
        categories=[category for category in Category],
    ),
    "Homelander": Seller(
        description="Сам себе хозяин! Всё для того, чтобы жить и не зависеть ни от кого!",
        categories=[Category.home, Category.food_growing, Category.electronics],
    ),
    "Bubble di": Seller(
        description="Целевой аудиторией являются матери, которые заботятся о здоровье своих близких",
        categories=[Category.kids, Category.hygiene, Category.home],
    ),
    "Bookinist": Seller(
        description="Все для школы, университетов, офисов. Дополнительно предоставляет книги, учебники, все для саморазвития",
        categories=[Category.chancellery, Category.education, Category.kids],
    ),
    "Gifier": Seller(
        description="Магазин качественной и удобной бытовой техники",
        categories=[Category.electronics],
    ),
    "TurboDrive": Seller(
        description="Профессиональные запчасти, масла и аксессуары для тюнинга вашего автомобиля. От хэтчбека до грузовика.",
        categories=[Category.auto, Category.electronics],
    ),

    "Happy Paw": Seller(
        description="Забота о ваших питомцах: премиальные корма, уютные домики, игрушки и средства гигиены для собак и кошек.",
        categories=[Category.pets, Category.hygiene],
    ),

    "Golden Era": Seller(
        description="Эксклюзивные ювелирные украшения из золота и серебра. Коллекционные часы и авторская бижутерия.",
        categories=[Category.jewelry, Category.accessories],
    ),

    "RockStar Shop": Seller(
        description="Музыкальные инструменты для начинающих и профи. Гитары, барабаны, синтезаторы и студийное оборудование.",
        categories=[Category.music, Category.electronics],
    ),

    "EcoLife": Seller(
        description="Товары для осознанного потребления: эко-посуда, многоразовые сумки, органическая косметика и товары для zero waste.",
        categories=[Category.home, Category.cosmetic, Category.hygiene],
    ),

    "BabyDream": Seller(
        description="Все для самых маленьких: коляски, кроватки, развивающие игрушки и безопасная детская одежда.",
        categories=[Category.kids, Category.clothes, Category.home],
    ),

    "FitPro": Seller(
        description="Профессиональное оборудование для домашних тренажерных залов: гантели, беговые дорожки, йога-коврики.",
        categories=[Category.sports, Category.home],
    ),

    "TechGuru": Seller(
        description="Комплектующие для ПК, периферия, серверное оборудование и умный дом для продвинутых пользователей.",
        categories=[Category.electronics, Category.home],
    ),

    "ArtMaster": Seller(
        description="Профессиональные материалы для художников и дизайнеров: краски, холсты, графические планшеты и наборы для творчества.",
        categories=[Category.chancellery, Category.education, Category.electronics],
    ),
}

import random
from pathlib import Path

import random, string

def randomword(length):
   letters = string.ascii_letters
   return ''.join(random.choice(letters) for i in range(length))

def generate_products(count=1000):

    host = "http://localhost:8000/api/v1"

    cat_ids = {}

    for cat in Category:
        data = {
            "name": cat.value,
        }
        cat_response = requests.post(url=host+"/categories", json=data)
        cat_ids[cat] = cat_response.json()["id"]


    for name in sellers.keys():

        # create new user - generate name, email and password
        data = {
            "name": randomword(12),
            "email": randomword(10) + "@gmail.com",
            "password": randomword(24),
        }
        user_response = requests.post(url=host+"/users", json=data)
        user_json = user_response.json()

        # create seller - post name and description of seller
        data = {
            "name": name,
            "user_id": user_json["id"],
            "description": sellers[name].description,
        }
        response = requests.post(url=host+"/sellers", json=data)
        response_json = response.json()

        sellers[name].seller_id = response_json["id"]

    keys = list(sellers.keys())
    for i in range(count):

        seller = random.choice(keys)
        description = sellers[seller].description
        category = random.choice(sellers[seller].categories)

        product = generate_product(seller, description, category.value)
        preview_url = generate_product_preview(seller, description, category.value, product["name"], product["image_prompt_en"])

        try:
            response = requests.get(preview_url, timeout=10)
            response.raise_for_status()
        except requests.exceptions.RequestException as e:
            print(f"Ошибка при скачивании изображения: {e}")
            return None

        file_data = BytesIO(response.content)
        filename = preview_url.split("/")[-1].split("?")[0]
        content_type = response.headers.get('Content-Type', 'application/octet-stream')

        files = {
            "file": (filename, file_data, content_type)
        }

        image_response = requests.post(
            url=f"{host}/products/upload_image",
            files=files,
        )
        try:
            image_json = image_response.json()
        except:
            print(image_response.status_code, image_response.text)

        data = {
            "name": product["name"],
            "description": product["description"],
            "category": cat_ids[category],
            "seller_id": sellers[seller].seller_id,
            'preview': image_json['url'],
            "price": product["price"],
            "characteristics": product["specs"],
        }

        # First, create product without image
        product_response = requests.post(url=host+"/products", json=data)

        product_data = product_response.json()
        product_id = product_data["id"]



if __name__ == "__main__":
    generate_products(50)
