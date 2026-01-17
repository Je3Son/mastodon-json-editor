import { useMemo, useState } from "react";

export default function App() {
  const [fileName, setFileName] = useState("");
  const [jsonData, setJsonData] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        setJsonData(data);
        setSelectedIds([]);
        setSearchQuery("");
      } catch (err) {
        alert("올바른 JSON 파일이 아닙니다.");
      }
    };
    reader.readAsText(file);
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleClearSelection = () => {
    setSelectedIds([]);
  };

  const handleDownload = () => {
    if (!jsonData) return;

    const newItems = jsonData.orderedItems.filter(
      (item) => !selectedIds.includes(item.id)
    );

    const newJson = {
      ...jsonData,
      totalItems: newItems.length,
      orderedItems: newItems,
    };

    const blob = new Blob([JSON.stringify(newJson, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;

    const base = fileName?.endsWith(".json") ? fileName.slice(0, -5) : fileName;
    a.download = `${base || "outbox"}_filtered.json`;

    a.click();
    URL.revokeObjectURL(url);
  };

  // ✅ URL + 본문(contentMap.ko + content)까지 검색
  const filteredItems = useMemo(() => {
    if (!jsonData?.orderedItems) return [];
    const q = searchQuery.trim();
    if (!q) return jsonData.orderedItems;

    return jsonData.orderedItems.filter((item) => {
      const url = item?.object?.url || "";
      const contentKo = item?.object?.contentMap?.ko || "";
      const content = item?.object?.content || "";

      return url.includes(q) || contentKo.includes(q) || content.includes(q);
    });
  }, [jsonData, searchQuery]);

  const selectedItems = useMemo(() => {
    if (!jsonData?.orderedItems) return [];
    const set = new Set(selectedIds);
    return jsonData.orderedItems.filter((item) => set.has(item.id));
  }, [jsonData, selectedIds]);

  return (
    <div style={{ padding: 16, fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>
        마스토돈 JSON 툿 삭제기
      </h1>

      <input type="file" accept="application/json" onChange={handleFileUpload} />

      {jsonData && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 13, color: "#666", marginBottom: 10 }}>
            총 툿 수: {jsonData.orderedItems?.length ?? 0}
          </div>

          <input
            placeholder="삭제할 툿 URL 또는 내용 키워드를 검색하세요"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "1px solid #ccc",
              borderRadius: 10,
              marginBottom: 14,
            }}
          />

          {/* ✅ 반응형: 모바일 세로 / 데스크톱 가로 5:5 */}
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            {/* 전체 툿 목록 */}
            <div style={{ flex: "1 1 420px", minWidth: 280 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>전체 툿 목록</div>

              <div
                style={{
                  maxHeight: 420,
                  overflowY: "auto",
                  border: "1px solid #ddd",
                  borderRadius: 12,
                  padding: 10,
                  background: "#fafafa",
                }}
              >
                {filteredItems.map((item) => {
                  const selected = selectedIds.includes(item.id);
                  const text = item?.object?.contentMap?.ko || "(내용 없음)";
                  const url = item?.object?.url || "(URL 없음)";

                  return (
                    <div
                      key={item.id}
                      onClick={() => toggleSelect(item.id)}
                      style={{
                        cursor: "pointer",
                        border: selected ? "2px solid #ff4d4f" : "1px solid #e5e5e5",
                        borderRadius: 12,
                        padding: 10,
                        marginBottom: 10,
                        background: "#fff",
                      }}
                    >
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{text}</div>
                      <div style={{ fontSize: 12, color: "#777", marginTop: 6 }}>
                        {url}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 선택된 툿 미리보기 */}
            <div style={{ flex: "1 1 420px", minWidth: 280 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>
                선택된 툿 미리보기 ({selectedItems.length}개)
              </div>

              <div
                style={{
                  maxHeight: 420,
                  overflowY: "auto",
                  border: "1px solid #ddd",
                  borderRadius: 12,
                  padding: 10,
                  background: "#fafafa",
                }}
              >
                {selectedItems.length === 0 ? (
                  <div style={{ fontSize: 13, color: "#777" }}>
                    선택된 항목이 없습니다.
                  </div>
                ) : (
                  selectedItems.map((item) => {
                    const text = item?.object?.contentMap?.ko || "(내용 없음)";
                    const url = item?.object?.url || "(URL 없음)";

                    return (
                      <div
                        key={item.id}
                        style={{
                          border: "1px solid #e5e5e5",
                          borderRadius: 12,
                          padding: 10,
                          marginBottom: 10,
                          background: "#fff",
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{text}</div>
                        <div style={{ fontSize: 12, color: "#777", marginTop: 6 }}>
                          {url}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            <button
              onClick={handleDownload}
              style={{
                padding: "10px 14px",
                borderRadius: 12,
                border: "1px solid #111",
                background: "#111",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              선택한 툿 삭제 후 JSON 다운로드
            </button>

            <button
              onClick={handleClearSelection}
              style={{
                padding: "10px 14px",
                borderRadius: 12,
                border: "1px solid #ccc",
                background: "#fff",
                cursor: "pointer",
              }}
            >
              선택 초기화
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
