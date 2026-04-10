from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Query
from sqlalchemy.orm import Session
import uuid

from storage import get_db, get_s3_bucket, S3Bucket
from api.schemas.product import ProductCreate, ProductUpdate, ProductInDB
from services.product_service import ProductService

router = APIRouter(prefix="/products", tags=["products"])

@router.post("/", response_model=ProductInDB, status_code=status.HTTP_201_CREATED)
async def create_product(
    product: ProductCreate,
    db: Session = Depends(get_db),
):

    service = ProductService(db)
    return service.create_product(product)

@router.post("/upload_image", status_code=status.HTTP_201_CREATED)
async def upload_image(
    file: UploadFile = File(...),
    s3_service: S3Bucket = Depends(get_s3_bucket),
):
    # Handle image upload if file is provided
    if file and s3_service:
        try:
            file_content = file.file.read()
            filename = file.filename
            content_type = file.content_type

            # Upload to S3
            preview_path = s3_service.upload_file_object(
                prefix="product_previews",
                file_content=file_content,
                original_filename=filename,
                content_type=content_type
            )

            # Set the preview URL
            preview_url = s3_service.get_public_url(preview_path)

            return {"url": preview_url}

        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"Failed to upload image: {str(e)}"
            )


@router.get("/{product_id}", response_model=ProductInDB)
def read_product(product_id: uuid.UUID, db: Session = Depends(get_db)):
    service = ProductService(db)
    db_product = service.get_product(product_id)
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product

@router.get("/", response_model=list[ProductInDB])
def read_products(offset: int = 0, limit: int = 100, ids: list[uuid.UUID] = [], db: Session = Depends(get_db)):
    service = ProductService(db)
    return service.get_products(offset, limit)

@router.put("/{product_id}", response_model=ProductInDB)
def update_product(product_id: uuid.UUID, product: ProductUpdate, db: Session = Depends(get_db)):
    service = ProductService(db)
    db_product = service.update_product(product_id, product)
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: uuid.UUID, db: Session = Depends(get_db)):
    service = ProductService(db)
    success = service.delete_product(product_id)
    if not success:
        raise HTTPException(status_code=404, detail="Product not found")
    return



@router.get("/{product_id}/similar", response_model=list[ProductInDB])
def get_similar_products(
    product_id: uuid.UUID,
    limit: int = Query(5, ge=1, le=20),
    db: Session = Depends(get_db)
):
    service = ProductService(db)

    similar = service.get_similar_products(product_id, top_k=limit)

    if not similar:
        raise HTTPException(status_code=404, detail="Product not found")

    return similar
