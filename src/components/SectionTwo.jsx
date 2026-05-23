import { useState } from "react";
import ExportModal from "./ExportModal";

export default function SectionTwo({ employees, schedule, onUpdateCell, currentMonth }) {
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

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

  const shiftTypes = { day: "Д", night: "Н", promo: "П", off: "—" };
  const shiftColors = {
    day: "shift-day",
    night: "shift-night",
    promo: "shift-promo",
    off: "shift-off",
  };

  const getShift = (employeeId, day) => {
    const date = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return schedule[`${employeeId}-${date}`] || "off";
  };

  const handleCellClick = (employeeId, day) => {
    const date = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const currentShift = getShift(employeeId, day);
    const shiftOrder = ["day", "night", "promo", "off"];
    const nextIndex = (shiftOrder.indexOf(currentShift) + 1) % shiftOrder.length;
    onUpdateCell(employeeId, date, shiftOrder[nextIndex]);
  };

  return (
    <div className="section-two">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "var(--space-3)",
        }}
      >
        <h2 className="calendar-title">Календарь — {currentMonth}</h2>
        <button
          className="export-btn"
          onClick={() => setIsExportModalOpen(true)}
          style={{ width: "auto", padding: "0 20px", gap: "8px" }}
        >
          Экспорт
        </button>
      </div>

      <div className="calendar-panel">
        <div className="calendar-scroll">
          <div className="calendar-grid">
            <div className="calendar-header">
              <div className="calendar-cell calendar-cell--employee-header">Сотрудник</div>
              {days.map((day) => (
                <div key={day} className="calendar-cell calendar-cell--header">
                  {day}
                </div>
              ))}
            </div>

            {employees.map((employee) => (
              <div key={employee.id} className="calendar-row">
                <div className="calendar-cell calendar-cell--employee">{employee.name}</div>
                {days.map((day) => {
                  const shift = getShift(employee.id, day);
                  return (
                    <div
                      key={day}
                      className={`calendar-cell calendar-cell--shift ${shiftColors[shift]}`}
                      onClick={() => handleCellClick(employee.id, day)}
                    >
                      {shiftTypes[shift]}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="calendar-instruction">
          <div className="calendar-instruction__title">Клик по ячейке — смена типа</div>
          <div className="calendar-instruction__legend">
            <div className="calendar-legend__item">
              <div className="calendar-legend__dot calendar-legend__dot--day"></div>
              <span>Д</span>
            </div>
            <div className="calendar-legend__item">
              <div className="calendar-legend__dot calendar-legend__dot--night"></div>
              <span>Н</span>
            </div>
            <div className="calendar-legend__item">
              <div className="calendar-legend__dot calendar-legend__dot--promo"></div>
              <span>П</span>
            </div>
            <div className="calendar-legend__item">
              <div className="calendar-legend__dot calendar-legend__dot--off"></div>
              <span>—</span>
            </div>
          </div>
          <div className="calendar-instruction__footer">Сохраняется автоматически</div>
        </div>
      </div>

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        employees={employees}
        schedule={schedule}
        currentMonth={currentMonth}
      />
    </div>
  );
}
