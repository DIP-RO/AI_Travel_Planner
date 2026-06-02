import json

from sqlalchemy.orm import Session

from app.models.package import Package
from app.schemas.package_schema import PackageOut


def package_to_schema(package: Package) -> PackageOut:
    return PackageOut(
        id=package.id,
        title=package.title,
        location=package.location,
        price=package.price,
        duration=package.duration,
        type=package.type,
        tags=json.loads(package.tags),
        image=package.image,
        description=package.description,
    )


def get_all_packages(db: Session) -> list[PackageOut]:
    packages = db.query(Package).order_by(Package.id).all()
    return [package_to_schema(package) for package in packages]


def get_package_by_id(db: Session, package_id: int) -> PackageOut | None:
    package = db.query(Package).filter(Package.id == package_id).first()
    return package_to_schema(package) if package else None
