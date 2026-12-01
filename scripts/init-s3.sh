#!/bin/bash
set -e

echo "Criando bucket S3 local..."
awslocal s3 mb s3://meu-bucket-portfolio 2>/dev/null || true
awslocal s3api put-bucket-acl --bucket meu-bucket-portfolio --acl public-read
echo "Bucket criado com sucesso!"
