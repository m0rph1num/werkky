import { useState, useEffect } from "react";
import arrowLeft from "../assets/icons/arrow-left.svg";
import arrowRight from "../assets/icons/arrow-right.svg";
import download from "../assets/icons/download.svg";
import EmployeeModal from "./EmployeeModal";
import WishModal from "./WishModal";

export default function SectionOne({
  currentMonth,
  onMonthChange,
  maxShiftsInRow,
  setMaxShiftsInRow,
  forbiddenDays,
  setForbiddenDays,
  employees,
  addEmployee,
  removeEmployee,
  wishes,
  addWish,
  removeWish,
  onBuildSchedule,
}) {
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [isWishModalOpen, setIsWishModalOpen] = useState(false);

  const daysOfWeek = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  const months = ["Апрель 2026", "Май 2026", "Июнь 2026", "Июль 2026", "Август 2026"];
  const currentIndex = months.indexOf(currentMonth);

  const prevMonth = () => currentIndex > 0 && onMonthChange(months[currentIndex - 1]);
  const nextMonth = () => currentIndex < months.length - 1 && onMonthChange(months[currentIndex + 1]);

  const toggleDay = (day) => {
    if (forbiddenDays.includes(day)) {
      setForbiddenDays(forbiddenDays.filter((d) => d !== day));
    } else {
      setForbiddenDays([...forbiddenDays, day]);
    }
  };

  const getWishLabel = (shiftType) => {
    switch (shiftType) {
      case "day":
        return "День";
      case "night":
        return "Ночь";
      case "off":
        return "Выходной";
      case "only_day":
        return "Только дневные";
      case "only_night":
        return "Только ночные";
      default:
        return shiftType;
    }
  };

  return (
    <div className="section-one">
      <header className="header">
        <div className="logo">
          <span>WERKKY</span>
        </div>
        <div className="nav-group">
          <button className="nav-btn" onClick={prevMonth}>
            <img src={arrowLeft} alt="Назад" width="20" height="20" />
          </button>
          <span className="current-month">{currentMonth}</span>
          <button className="nav-btn" onClick={nextMonth}>
            <img src={arrowRight} alt="Вперёд" width="20" height="20" />
          </button>
        </div>
      </header>

      <div className="settings-block">
        <h2 className="settings-title">Настройки</h2>
        <div className="settings-panel">
          <div className="settings-group">
            <h3 className="settings-subtitle">Основные параметры</h3>
            <div className="settings-row">
              <div className="settings-card">
                <span className="settings-card__label">Смены подряд</span>
                <div className="settings-card__value">
                  <input
                    type="text"
                    value={maxShiftsInRow}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9]/g, "");
                      setMaxShiftsInRow(val === "" ? 0 : Number(val));
                    }}
                    className="settings-edit"
                    placeholder="0"
                  />
                  <span className="settings-card__unit">макс</span>
                </div>
              </div>
              <div className="settings-card">
                <span className="settings-card__label">Запрещённые дни</span>
                <div className="days-grid">
                  {daysOfWeek.map((day) => (
                    <label key={day} className={`day-checkbox ${forbiddenDays.includes(day) ? "active" : ""}`}>
                      <input type="checkbox" checked={forbiddenDays.includes(day)} onChange={() => toggleDay(day)} />
                      {day}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="settings-group">
            <h3 className="settings-subtitle">Сотрудники</h3>
            <div className="settings-list">
              {employees.map((emp) => (
                <div key={emp.id} className="settings-chip">
                  {emp.name}
                  <button onClick={() => removeEmployee(emp.id)} className="settings-chip__remove">
                    ×
                  </button>
                </div>
              ))}
              <button className="settings-add-btn" onClick={() => setIsEmployeeModalOpen(true)}>
                +
              </button>
            </div>
          </div>

          <div className="settings-group">
            <h3 className="settings-subtitle">Пожелания</h3>
            <div className="wishes-list">
              {wishes.length === 0 ? (
                <div style={{ color: "var(--text-tertiary)", fontSize: "13px", padding: "20px", textAlign: "center" }}>
                  Нет пожеланий на {currentMonth}
                </div>
              ) : (
                wishes.map((wish) => {
                  const employee = employees.find((e) => e.id === wish.employeeId);
                  const startDate = new Date(wish.startDate);
                  const endDate = new Date(wish.endDate);
                  const startDay = startDate.getDate();
                  const endDay = endDate.getDate();
                  const monthName = startDate.toLocaleString("ru", { month: "long" });
                  const periodText =
                    startDay === endDay ? `${startDay} ${monthName}` : `${startDay}-${endDay} ${monthName}`;

                  const wishConfig = {
                    off: { label: "Выходной", class: "wish-off" },
                    day: { label: "Дневная", class: "wish-day" },
                    night: { label: "Ночная", class: "wish-night" },
                    only_day: { label: "Только дневные", class: "wish-only-day" },
                    only_night: { label: "Только ночные", class: "wish-only-night" },
                  };
                  const config = wishConfig[wish.shiftType] || wishConfig.off;

                  return (
                    <div key={wish.id} className={`wish-card ${config.class}`}>
                      <div className="wish-card__avatar">{employee?.name?.charAt(0) || "?"}</div>
                      <div className="wish-card__info">
                        <div className="wish-card__name">{employee?.name || "?"}</div>
                        <div className="wish-card__period">{periodText}</div>
                      </div>
                      <div className="wish-card__type">
                        <span>{config.label}</span>
                      </div>
                      <button onClick={() => removeWish(wish.id)} className="wish-card__remove">
                        ×
                      </button>
                    </div>
                  );
                })
              )}
              <button className="wishes-add-btn" onClick={() => setIsWishModalOpen(true)}>
                + Добавить пожелание
              </button>
            </div>
          </div>

          <button className="build-btn" onClick={onBuildSchedule}>
            Построить график
          </button>
        </div>
      </div>

      <EmployeeModal isOpen={isEmployeeModalOpen} onClose={() => setIsEmployeeModalOpen(false)} onAdd={addEmployee} />
      <WishModal
        isOpen={isWishModalOpen}
        onClose={() => setIsWishModalOpen(false)}
        employees={employees}
        onAdd={addWish}
        currentMonth={currentMonth}
      />
    </div>
  );
}
