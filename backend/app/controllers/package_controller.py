from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.package_schema import PackageOut
from fastapi import HTTPException

from app.services.package_service import get_all_packages, get_package_by_id

router = APIRouter(prefix="/packages", tags=["Packages"])


@router.get("", response_model=list[PackageOut])
def list_packages(db: Session = Depends(get_db)) -> list[PackageOut]:
    return get_all_packages(db)


@router.get("/{package_id}", response_model=PackageOut)
def package_details(package_id: int, db: Session = Depends(get_db)) -> PackageOut:
    package = get_package_by_id(db, package_id)
    if package is None:
        raise HTTPException(status_code=404, detail="Package not found")
    return package
