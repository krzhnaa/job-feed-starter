import pytest

from jobfeed.feed import is_fresher, load, search

JOBS = load()


def test_default_is_fresher_only_and_newest_first():
    result = search(JOBS)
    assert result and all(is_fresher(j) for j in result)
    dates = [j["posted_on"] for j in result]
    assert dates == sorted(dates, reverse=True)


def test_city_ignores_case_and_spelling():
    assert search(JOBS, city="PUNE") == search(JOBS, city="pune")
    result = search(JOBS, city="Bangalore")
    assert result and all(j["city"] == "Bengaluru" for j in result)


def test_role_ignores_case():
    result = search(JOBS, role_contains="ANALYST")
    assert result and all("analyst" in j["title"].lower() for j in result)


def test_city_and_role_together():
    result = search(JOBS, city="Pune", role_contains="analyst")
    assert result and all(j["city"] == "Pune" and "analyst" in j["title"].lower() for j in result)


def test_fresher_only_false_returns_more():
    assert len(search(JOBS, fresher_only=False)) > len(search(JOBS))


def test_unknown_city_gives_empty_list():
    assert search(JOBS, city="Atlantis") == []


def test_input_list_is_not_changed():
    jobs = [{"id": "1", "title": "Analyst", "company": "A", "city": "bangalore",
             "experience": "Fresher", "posted_on": "2026-11-01", "url": "u"}]
    search(jobs)
    assert jobs[0]["city"] == "bangalore"


def test_endpoint():
    pytest.importorskip("flask")
    from app import app
    data = app.test_client().get("/jobs?city=Pune&q=analyst").get_json()
    assert data and all(j["city"] == "Pune" and "analyst" in j["title"].lower() for j in data)
