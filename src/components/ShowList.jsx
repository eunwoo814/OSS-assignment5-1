import React, { useEffect, useState } from "react";

const API_URL = "https://6915289d84e8bd126af8d8de.mockapi.io/users";

export default function ShowList() {
  const [users, setUsers] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    part: "web",
    age: "",
    city: "",
    email: "",
  });

  const loadUsers = async (q) => {
    try {
      setLoading(true);
      const url = q ? `${API_URL}?search=${encodeURIComponent(q)}` : API_URL;
      const res = await fetch(url);
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      console.error(e);
      alert("목록을 불러오는 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadUsers(keyword.trim());
  };

  const handleDelete = async (id) => {
    if (!window.confirm("정말 삭제하시겠습니까?")) return;
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (e) {
      console.error(e);
      alert("삭제 중 오류가 발생했습니다.");
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      name: "",
      part: "web",
      age: "",
      city: "",
      email: "",
    });
    openModal();
  };

  const openEditModal = (user) => {
    setEditingId(user.id);
    setForm({
      name: user.name || "",
      part: user.part || "web",
      age: user.age ?? "",
      city: user.city || "",
      email: user.email || "",
    });
    openModal();
  };

  const openModal = () => {
    const modalEl = document.getElementById("editModal");
    if (!modalEl) return;
    const modal = window.bootstrap
      ? window.bootstrap.Modal.getOrCreateInstance(modalEl)
      : null;
    if (modal) modal.show();
  };

  const closeModal = () => {
    const modalEl = document.getElementById("editModal");
    if (!modalEl) return;
    const modal = window.bootstrap
      ? window.bootstrap.Modal.getOrCreateInstance(modalEl)
      : null;
    if (modal) modal.hide();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      alert("name과 email은 필수입니다.");
      return;
    }

    const body = {
      name: form.name.trim(),
      part: form.part,
      age: Number(form.age) || 0,
      city: form.city.trim(),
      email: form.email.trim(),
    };

    try {
      if (editingId) {
        const res = await fetch(`${API_URL}/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const updated = await res.json();
        setUsers((prev) =>
          prev.map((u) => (u.id === editingId ? updated : u))
        );
      } else {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const created = await res.json();
        setUsers((prev) => [...prev, created]);
      }
      closeModal();
    } catch (e) {
      console.error(e);
      alert("저장 중 오류가 발생했습니다.");
    }
  };

  return (
    <div className="container py-4">
      <header className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">HW 5-1 · React AJAX CRUD</h2>
        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreateModal}
        >
          새 데이터 추가
        </button>
      </header>

      <form
        className="d-flex justify-content-end gap-2 mb-3"
        onSubmit={handleSearch}
      >
        <input
          className="form-control w-auto"
          placeholder="이름 / 도시 / 파트 검색"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <button className="btn btn-outline-secondary" type="submit">
          검색
        </button>
        <button
          className="btn btn-outline-dark"
          type="button"
          onClick={() => {
            setKeyword("");
            loadUsers();
          }}
        >
          초기화
        </button>
      </form>

      <div className="card">
        <div className="card-header d-flex justify-content-between">
          <span>사용자 목록</span>
          <span className="text-muted">
            {loading ? "불러오는 중..." : `총 ${users.length}건`}
          </span>
        </div>
        <div className="table-responsive">
          <table className="table table-sm mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th style={{ width: 60 }}>id</th>
                <th>name</th>
                <th>part</th>
                <th style={{ width: 80 }}>age</th>
                <th>city</th>
                <th>email</th>
                <th style={{ width: 140 }}>액션</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>
                    <span className="badge text-bg-secondary text-uppercase">
                      {u.part}
                    </span>
                  </td>
                  <td>{u.age}</td>
                  <td>{u.city}</td>
                  <td>{u.email}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary me-1"
                      onClick={() => openEditModal(u)}
                    >
                      편집
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(u.id)}
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && !loading && (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    데이터가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div
        className="modal fade"
        id="editModal"
        tabIndex="-1"
        aria-hidden="true"
      >
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">
                {editingId ? "데이터 수정" : "새 데이터 추가"}
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
                onClick={closeModal}
              />
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label">name</label>
                <input
                  className="form-control"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="예: Alice"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">part</label>
                <select
                  className="form-select"
                  name="part"
                  value={form.part}
                  onChange={handleChange}
                >
                  <option value="web">web</option>
                  <option value="server">server</option>
                  <option value="ios">ios</option>
                  <option value="android">android</option>
                  <option value="design">design</option>
                  <option value="ai">ai</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">age</label>
                <input
                  type="number"
                  className="form-control"
                  name="age"
                  value={form.age}
                  onChange={handleChange}
                  min="0"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">city</label>
                <input
                  className="form-control"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="예: Seoul"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">email</label>
                <input
                  type="email"
                  className="form-control"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                data-bs-dismiss="modal"
                onClick={closeModal}
              >
                닫기
              </button>
              <button type="button" className="btn btn-primary" onClick={handleSave}>
                저장
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
