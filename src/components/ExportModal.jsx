import { useState, useRef } from "react";
import html2canvas from "html2canvas";

export default function ExportModal({ isOpen, onClose, employees, schedule, currentMonth }) {
  const [exportType, setExportType] = useState("all");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const [isEmployeeDropdownOpen, setIsEmployeeDropdownOpen] = useState(false);
  const exportRef = useRef(null);

  if (!isOpen && !isClosing) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  const monthMap = {
    Январь: 0,
    Февраль: 1,
    Март: 2,
    Апрель: 3,
    Май: 4,
    Июнь: 5,
    Июль: 6,
    Август: 7,
    Сентябрь: 8,
    Октябрь: 9,
    Ноябрь: 10,
    Декабрь: 11,
  };
  const parts = currentMonth.split(" ");
  const monthName = parts[0];
  const year = parts.length > 1 ? parseInt(parts[1], 10) : 2026;
  const monthIndex = monthMap[monthName];
  if (monthIndex === undefined) throw new Error(`Неизвестный месяц: ${monthName}`);

  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const getWeekday = (day) => {
    const date = new Date(year, monthIndex, day);
    const weekdays = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
    return weekdays[date.getDay()];
  };

  const shiftTypes = { day: "Д", night: "Н", promo: "П", off: "—" };
  const shiftColors = {
    day: { bg: "rgba(139, 92, 246, 0.25)", text: "#c4b5fd" },
    night: { bg: "rgba(59, 130, 246, 0.25)", text: "#93c5fd" },
    promo: { bg: "rgba(16, 185, 129, 0.25)", text: "#6ee7b7" },
    off: { bg: "rgba(107, 114, 128, 0.2)", text: "#9ca3af" },
  };

  const getShift = (employeeId, day) => {
    const date = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return schedule[`${employeeId}-${date}`] || "off";
  };

  const exportAsImage = async () => {
    const element = exportRef.current;
    if (!element) return;

    const canvas = await html2canvas(element, {
      scale: 2.5,
      backgroundColor: "#0a0a0f",
      logging: false,
      useCORS: true,
    });

    const link = document.createElement("a");
    const filename =
      exportType === "all"
        ? `werkky_${currentMonth.replace(" ", "_")}.png`
        : `werkky_${employees.find((e) => e.id === selectedEmployeeId)?.name}_${currentMonth.replace(" ", "_")}.png`;
    link.download = filename;
    link.href = canvas.toDataURL();
    link.click();
    handleClose();
  };

  const filteredEmployees = exportType === "all" ? employees : employees.filter((e) => e.id === selectedEmployeeId);
  const selectedEmployee = employees.find((e) => e.id === selectedEmployeeId);

  return (
    <>
      <div className={`modal-overlay ${isClosing ? "modal-overlay--closing" : ""}`} onClick={handleClose}>
        <div className="modal" style={{ maxWidth: "500px" }} onClick={(e) => e.stopPropagation()}>
          <div className="modal__header">
            <h3 className="modal__title">Экспорт графика</h3>
            <button className="modal__close" onClick={handleClose}>
              ×
            </button>
          </div>

          <div className="modal__body">
            <div className="modal__field">
              <label className="modal__label">Формат экспорта</label>
              <div className="modal__export-options">
                <div
                  className={`modal__export-option ${exportType === "all" ? "modal__export-option--active" : ""}`}
                  onClick={() => setExportType("all")}
                >
                  <div className={`modal__custom-radio ${exportType === "all" ? "modal__custom-radio--active" : ""}`}>
                    {exportType === "all" && <div className="modal__custom-radio__dot"></div>}
                  </div>
                  <span>Весь график</span>
                </div>
                <div
                  className={`modal__export-option ${exportType === "employee" ? "modal__export-option--active" : ""}`}
                  onClick={() => setExportType("employee")}
                >
                  <div
                    className={`modal__custom-radio ${exportType === "employee" ? "modal__custom-radio--active" : ""}`}
                  >
                    {exportType === "employee" && <div className="modal__custom-radio__dot"></div>}
                  </div>
                  <span>Конкретный сотрудник</span>
                </div>
              </div>
            </div>

            {exportType === "employee" && (
              <div className="modal__field">
                <label className="modal__label">Сотрудник</label>
                <div className="custom-dropdown">
                  <button
                    className="custom-dropdown__trigger"
                    onClick={() => setIsEmployeeDropdownOpen(!isEmployeeDropdownOpen)}
                  >
                    {selectedEmployee ? selectedEmployee.name : "Выберите сотрудника"}
                    <span className="custom-dropdown__arrow">▼</span>
                  </button>
                  {isEmployeeDropdownOpen && (
                    <div className="custom-dropdown__menu custom-dropdown__menu--scroll">
                      {employees.map((emp) => (
                        <div
                          key={emp.id}
                          className="custom-dropdown__item"
                          onClick={() => {
                            setSelectedEmployeeId(emp.id);
                            setIsEmployeeDropdownOpen(false);
                          }}
                        >
                          {emp.name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="modal__footer">
            <button className="modal__btn modal__btn--cancel" onClick={handleClose}>
              Отмена
            </button>
            <button
              className="modal__btn modal__btn--submit"
              onClick={exportAsImage}
              disabled={exportType === "employee" && !selectedEmployeeId}
            >
              Экспорт в PNG
            </button>
          </div>
        </div>
      </div>

      {/* Скрытый блок для экспорта со стилизованным календарём */}
      <div style={{ position: "fixed", top: "-9999px", left: "-9999px" }}>
        <div
          ref={exportRef}
          style={{
            background: "#0a0a0f",
            padding: "32px",
            borderRadius: "24px",
            minWidth: "fit-content",
            fontFamily: "Manrope, system-ui, sans-serif",
          }}
        >
          {/* Хедер - без фона у логотипа */}
          <div
            style={{
              textAlign: "center",
              marginBottom: "32px",
              borderBottom: "1px solid #22222c",
              paddingBottom: "24px",
            }}
          >
            <div
              style={{
                fontSize: "32px",
                fontWeight: 800,
                color: "#ededf0",
                letterSpacing: "6px",
              }}
            >
              WERKKY
            </div>
            <div style={{ fontSize: "14px", color: "#8b5cf6", marginTop: "8px", fontWeight: 500 }}>График работы</div>
            <div style={{ fontSize: "16px", color: "#ededf0", marginTop: "4px", fontWeight: 600 }}>{currentMonth}</div>
          </div>

          {/* Таблица календаря */}
          <table
            style={{
              borderCollapse: "collapse",
              width: "100%",
              borderRadius: "16px",
              overflow: "hidden",
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    padding: "14px 20px",
                    border: "1px solid #22222c",
                    background: "#13131a",
                    color: "#9ca3af",
                    fontSize: "13px",
                    fontWeight: 600,
                    textAlign: "left",
                    position: "sticky",
                    left: 0,
                  }}
                >
                  Сотрудник
                </th>
                {days.map((day) => (
                  <th
                    key={day}
                    style={{
                      padding: "14px 8px",
                      border: "1px solid #22222c",
                      background: "#13131a",
                      color: "#9ca3af",
                      fontSize: "12px",
                      fontWeight: 600,
                      textAlign: "center",
                      minWidth: "55px",
                    }}
                  >
                    <div>{day}</div>
                    <div style={{ fontSize: "10px", color: "#6b7280", marginTop: "4px" }}>{getWeekday(day)}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((employee, empIdx) => (
                <tr key={employee.id}>
                  <td
                    style={{
                      padding: "12px 20px",
                      border: "1px solid #22222c",
                      background: empIdx % 2 === 0 ? "#13131a" : "rgba(19, 19, 26, 0.6)",
                      color: "#ededf0",
                      fontSize: "14px",
                      fontWeight: 600,
                      position: "sticky",
                      left: 0,
                    }}
                  >
                    {employee.name}
                  </td>
                  {days.map((day) => {
                    const shift = getShift(employee.id, day);
                    const colors = shiftColors[shift];
                    return (
                      <td
                        key={day}
                        style={{
                          padding: "12px 8px",
                          border: "1px solid #22222c",
                          background: colors.bg,
                          color: colors.text,
                          fontSize: "15px",
                          fontWeight: 700,
                          textAlign: "center",
                          transition: "all 0.2s ease",
                        }}
                      >
                        {shiftTypes[shift]}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          {/* Легенда с промо */}
          <div
            style={{
              marginTop: "24px",
              paddingTop: "20px",
              borderTop: "1px solid #22222c",
              display: "flex",
              justifyContent: "center",
              gap: "32px",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div
                style={{ width: "20px", height: "20px", background: "rgba(139, 92, 246, 0.25)", borderRadius: "6px" }}
              ></div>
              <span style={{ fontSize: "12px", color: "#c4b5fd", fontWeight: 500 }}>Дневная (Д)</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div
                style={{ width: "20px", height: "20px", background: "rgba(59, 130, 246, 0.25)", borderRadius: "6px" }}
              ></div>
              <span style={{ fontSize: "12px", color: "#93c5fd", fontWeight: 500 }}>Ночная (Н)</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div
                style={{ width: "20px", height: "20px", background: "rgba(16, 185, 129, 0.25)", borderRadius: "6px" }}
              ></div>
              <span style={{ fontSize: "12px", color: "#6ee7b7", fontWeight: 500 }}>Промо (П)</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div
                style={{ width: "20px", height: "20px", background: "rgba(107, 114, 128, 0.2)", borderRadius: "6px" }}
              ></div>
              <span style={{ fontSize: "12px", color: "#9ca3af", fontWeight: 500 }}>Выходной (—)</span>
            </div>
          </div>

          {/* Футер */}
          <div
            style={{
              textAlign: "center",
              marginTop: "24px",
              fontSize: "11px",
              color: "#4b5563",
              paddingTop: "16px",
              borderTop: "1px solid #22222c",
            }}
          >
            Построено в WERKKY — Планировщик графиков работы
          </div>
        </div>
      </div>
    </>
  );
}
