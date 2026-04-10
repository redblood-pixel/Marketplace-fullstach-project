import uuid
from io import BytesIO
from pathlib import Path
from typing import Union, Optional
import boto3
from botocore.client import Config
from botocore.exceptions import ClientError

from core import settings

import os
from functools import lru_cache

class S3Bucket:
    def __init__(
        self,
        bucket_name: str,
        endpoint: str,
        access_key: str,
        secret_key: str,
        region_name: str = "us-east-1",
    ):
        self.bucket_name = bucket_name
        self.endpoint = endpoint
        self.access_key = access_key
        self.secret_key = secret_key
        self.region_name = region_name
        self.client = self._create_client()
        self._ensure_bucket_exists()
        self.set_public_policy()

    def _create_client(self) -> boto3.client:
        return boto3.client(
            "s3",
            endpoint_url=self.endpoint,
            aws_access_key_id=self.access_key,
            aws_secret_access_key=self.secret_key,
            region_name=self.region_name,
            config=Config(signature_version="s3v4"),
        )

    def _ensure_bucket_exists(self):
        try:
            self.client.head_bucket(Bucket=self.bucket_name)
        except ClientError:
            self.client.create_bucket(Bucket=self.bucket_name, )

    def set_public_policy(self):
        policy = {
            "Version": "2012-10-17",
            "Statement": [
                {
                    "Effect": "Allow",
                    "Principal": {"AWS": "*"},
                    "Action": ["s3:GetObject"],
                    "Resource": [f"arn:aws:s3:::{self.bucket_name}/*"]
                }
            ]
        }
        import json
        self.client.put_bucket_policy(
            Bucket=self.bucket_name,
            Policy=json.dumps(policy)
        )
        print(f"Policy set for bucket: {self.bucket_name}")

    def upload_file_object(
        self,
        prefix: str,
        file_content: bytes,
        original_filename: str,
        content_type: Optional[str] = None,
    ) -> str:
        ext = ".jpg"
        unique_filename = f"{uuid.uuid4()}{ext}"
        destination_path = str(Path(prefix, unique_filename))

        buffer = BytesIO(file_content)

        extra_args = {}
        if content_type:
            extra_args["ContentType"] = content_type

        self.client.upload_fileobj(
            Fileobj=buffer,
            Bucket=self.bucket_name,
            Key=destination_path,
            ExtraArgs=extra_args
        )

        return destination_path

    def get_public_url(self, key: str) -> str:
        return f"{self.endpoint}/{self.bucket_name}/{key}"

@lru_cache()
def get_s3_bucket() -> S3Bucket:
    return S3Bucket(
        bucket_name="products-images",
        endpoint=settings.S3_URL,
        access_key=settings.S3_ACCESS_KEY,
        secret_key=settings.S3_SECRET_KEY,
    )
