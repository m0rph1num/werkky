import { useState, useEffect } from "react";

export default function WishModal({ isOpen, onClose, employees, onAdd, currentMonth }) {
  const [employeeId, setEmployeeId] = useState("");
  const [startDay, setStartDay] = useState("");
  const [endDay, setEndDay] = useState("");
  const [shiftType, setShiftType] = useState("off");
  const [isClosing, setIsClosing] = useState(false);
  const [isEmployeeDropdownOpen, setIsEmployeeDropdownOpen] = useState(false);

  const monthParts = currentMonth.split(" ");
  const currentMonthName = monthParts[0];
  const currentYear = monthParts[1] || "2026";

  const monthNames = { Апрель: 4, Май: 5, Июнь: 6, Июль: 7, Август: 8 };
  const monthIndex = monthNames[currentMonthName];

  let daysInMonth = 31;
  if (monthIndex) {
    daysInMonth = new Date(Number(currentYear), monthIndex, 0).getDate();
  }

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setEmployeeId("");
      setStartDay("");
      setEndDay("");
      setShiftType("off");
    }
  }, [isOpen]);

  if (!isOpen && !isClosing) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  const shiftLabels = {
    off: "Выходной",
    day: "Дневная смена",
    night: "Ночная смена",
    only_day: "Только дневные (на месяц)",
    only_night: "Только ночные (на месяц)",
  };

  const shiftDescriptions = {
    off: "Сотрудник не работает в выбранные дни",
    day: "Сотрудник хочет работать в дневную смену",
    night: "Сотрудник хочет работать в ночную смену",
    only_day: "Сотрудник может работать ТОЛЬКО в дневные смены (на весь месяц)",
    only_night: "Сотрудник может работать ТОЛЬКО в ночные смены (на весь месяц)",
  };

  const handleSubmit = () => {
    if (!employeeId) return;

    let startDate, endDate;

    // Для "только дневные" и "только ночные" — весь месяц
    if (shiftType === "only_day" || shiftType === "only_night") {
      startDate = `${currentYear}-${String(monthIndex).padStart(2, "0")}-01`;
      endDate = `${currentYear}-${String(monthIndex).padStart(2, "0")}-${daysInMonth}`;
    } else {
      // Для выходного, дневной, ночной — выбранный диапазон
      const start = parseInt(startDay);
      const end = endDay ? parseInt(endDay) : start;

      if (!start) return; // не выбран день

      startDate = `${currentYear}-${String(monthIndex).padStart(2, "0")}-${String(start).padStart(2, "0")}`;
      endDate = `${currentYear}-${String(monthIndex).padStart(2, "0")}-${String(end).padStart(2, "0")}`;
    }

    onAdd(Number(employeeId), startDate, endDate, shiftType);
    handleClose();
  };

  const selectedEmployee = employees.find((e) => e.id === Number(employeeId));
  const maxDays = daysInMonth > 0 ? daysInMonth : 31;

  const handleStartDayChange = (e) => {
    const val = e.target.value;
    if (val === "") {
      setStartDay("");
      return;
    }
    const num = parseInt(val);
    if (!isNaN(num) && num >= 1 && num <= maxDays) {
      setStartDay(val);
    }
  };

  const handleEndDayChange = (e) => {
    const val = e.target.value;
    if (val === "") {
      setEndDay("");
      return;
    }
    const num = parseInt(val);
    if (!isNaN(num) && num >= 1 && num <= maxDays) {
      setEndDay(val);
    }
  };

  // Показываем инпуты для: off, day, night (НЕ показываем для only_day и only_night)
  const showDateRange = shiftType !== "only_day" && shiftType !== "only_night";

  return (
    <div className={`modal-overlay ${isClosing ? "modal-overlay--closing" : ""}`} onClick={handleClose}>
      <div className={`modal modal--large ${isClosing ? "modal--closing" : ""}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h3 className="modal__title">Добавить пожелание</h3>
          <button className="modal__close" onClick={handleClose}>
            ×
          </button>
        </div>

        <div className="modal__body">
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
                <div className="custom-dropdown__menu">
                  {employees.map((emp) => (
                    <div
                      key={emp.id}
                      className="custom-dropdown__item"
                      onClick={() => {
                        setEmployeeId(String(emp.id));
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

          {showDateRange && (
            <div className="modal__field">
              <label className="modal__label">Период</label>
              <div className="modal__date-range">
                <div className="modal__date-field">
                  <span className="modal__date-label">С</span>
                  <input
                    type="text"
                    className="modal__input"
                    value={startDay}
                    onChange={handleStartDayChange}
                    placeholder="1"
                  />
                </div>
                <div className="modal__date-field">
                  <span className="modal__date-label">По</span>
                  <input
                    type="text"
                    className="modal__input"
                    value={endDay}
                    onChange={handleEndDayChange}
                    placeholder={String(maxDays)}
                  />
                </div>
              </div>
            </div>
          )}

          {!showDateRange && (
            <div className="modal__field">
              <div className="modal__info">📅 Настройка применяется на весь месяц {currentMonthName}</div>
            </div>
          )}

          <div className="modal__field">
            <label className="modal__label">Тип пожелания</label>
            <div className="modal__shift-options">
              {["off", "day", "night", "only_day", "only_night"].map((type) => (
                <div
                  key={type}
                  className={`modal__shift-option ${shiftType === type ? "modal__shift-option--active" : ""}`}
                  onClick={() => setShiftType(type)}
                >
                  <div className={`modal__custom-radio ${shiftType === type ? "modal__custom-radio--active" : ""}`}>
                    {shiftType === type && <div className="modal__custom-radio__dot"></div>}
                  </div>
                  <div>
                    <div className="modal__shift-label">{shiftLabels[type]}</div>
                    <div className="modal__shift-desc">{shiftDescriptions[type]}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="modal__footer">
          <button className="modal__btn modal__btn--cancel" onClick={handleClose}>
            Отмена
          </button>
          <button className="modal__btn modal__btn--submit" onClick={handleSubmit}>
            Добавить
          </button>
        </div>
      </div>
    </div>
  );
}
