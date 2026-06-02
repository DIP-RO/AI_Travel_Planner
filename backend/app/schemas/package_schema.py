from pydantic import BaseModel, ConfigDict


class PackageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    location: str
    price: int
    duration: str
    type: str
    tags: list[str]
    image: str
    description: str
