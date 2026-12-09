from __future__ import annotations

from qubrics.gateway.models.search_response_data_inner_price import SearchResponseDataInnerPrice
from qubrics.gateway.models.validation_response import ValidationResponse


def test_search_price_variants_each_decode() -> None:
    fixed = SearchResponseDataInnerPrice.from_dict({"currency": "USD", "microdollars": 1000})
    by_supplier = SearchResponseDataInnerPrice.from_dict(
        {"currency": "USD", "suppliers": [{"supplier": "acme", "microdollars": 900}]}
    )

    assert fixed.to_dict() == {"currency": "USD", "microdollars": 1000}
    assert by_supplier.to_dict() == {"currency": "USD", "suppliers": [{"supplier": "acme", "microdollars": 900}]}


def test_boolean_constants_accept_json_booleans() -> None:
    response = ValidationResponse.from_dict(
        {
            "ok": True,
            "data": {"email": "a@example.com", "result": "valid", "served_by": "acme", "served_by_fallback": False},
            "meta": {"request_id": "req_fixture"},
        }
    )

    assert response is not None and response.ok is True
