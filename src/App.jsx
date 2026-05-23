import { useState, useEffect } from "react";
import SectionOne from "./components/SectionOne";
import SectionTwo from "./components/SectionTwo";
import SectionThree from "./components/SectionThree";
import { generateSchedule } from "./utils/scheduleAlgorithm";

function App() {
  const [currentMonth, setCurrentMonth] = useState("Май 2026");
  const [activeSection, setActiveSection] = useState(1);

  const monthKey = currentMonth.replace(/ /g, "_");

  const [maxShiftsInRow, setMaxShiftsInRow] = useState(() => {
    const saved = localStorage.getItem(`werkky_${monthKey}_maxShiftsInRow`);
    return saved ? Number(saved) : 5;
  });

  const [forbiddenDays, setForbiddenDays] = useState(() => {
    const saved = localStorage.getItem(`werkky_${monthKey}_forbiddenDays`);
    return saved ? JSON.parse(saved) : ["Сб", "Вс"];
  });

  const [employees, setEmployees] = useState(() => {
    const saved = localStorage.getItem(`werkky_employees`);
    return saved
      ? JSON.parse(saved)
      : [
          { id: 1, name: "Ева" },
          { id: 2, name: "Настя" },
          { id: 3, name: "Лера" },
          { id: 4, name: "Маша" },
          { id: 5, name: "Максим" },
          { id: 6, name: "Дима" },
          { id: 7, name: "Егор" },
          { id: 8, name: "Ярик" },
        ];
  });

  const [wishesByMonth, setWishesByMonth] = useState(() => {
    const saved = localStorage.getItem(`werkky_wishesByMonth`);
    return saved ? JSON.parse(saved) : {};
  });

  const wishes = wishesByMonth[monthKey] || [];

  const setWishes = (newWishes) => {
    setWishesByMonth((prev) => ({
      ...prev,
      [monthKey]: newWishes,
    }));
  };

  const [schedule, setSchedule] = useState({});

  useEffect(() => {
    localStorage.setItem(`werkky_employees`, JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem(`werkky_wishesByMonth`, JSON.stringify(wishesByMonth));
  }, [wishesByMonth]);

  useEffect(() => {
    localStorage.setItem(`werkky_${monthKey}_maxShiftsInRow`, maxShiftsInRow);
  }, [maxShiftsInRow, monthKey]);

  useEffect(() => {
    localStorage.setItem(`werkky_${monthKey}_forbiddenDays`, JSON.stringify(forbiddenDays));
  }, [forbiddenDays, monthKey]);

  useEffect(() => {
    if (Object.keys(schedule).length > 0) {
      localStorage.setItem(`werkky_${monthKey}_schedule`, JSON.stringify(schedule));
    }
  }, [schedule, monthKey]);

  useEffect(() => {
    const savedMaxShifts = localStorage.getItem(`werkky_${monthKey}_maxShiftsInRow`);
    setMaxShiftsInRow(savedMaxShifts ? Number(savedMaxShifts) : 5);

    const savedForbiddenDays = localStorage.getItem(`werkky_${monthKey}_forbiddenDays`);
    setForbiddenDays(savedForbiddenDays ? JSON.parse(savedForbiddenDays) : ["Сб", "Вс"]);

    const savedSchedule = localStorage.getItem(`werkky_${monthKey}_schedule`);
    setSchedule(savedSchedule ? JSON.parse(savedSchedule) : {});
  }, [monthKey]);

  const buildSchedule = () => {
    console.log("Building schedule with:", {
      employees,
      wishes,
      maxShiftsInRow,
      forbiddenDays,
      currentMonth,
    });

    const { schedule: newSchedule, report } = generateSchedule({
      employees,
      wishes,
      forbiddenDays,
      currentMonth,
      maxConsecutiveWork: maxShiftsInRow,
      maxConsecutiveOff: 10,
    });

    console.log("========== ОТЧЁТ ПО ГРАФИКУ ==========");
    console.log(`Статус: ${report.summary.status}`);
    console.log(`Всего смен: ${report.summary.totalScheduled} из ${report.summary.totalSlotsNeeded}`);
    if (report.violations.length > 0) {
      console.log("Нарушения:");
      report.violations.forEach((v) => console.log(`  ❌ ${v}`));
    } else {
      console.log("✅ Все правила соблюдены!");
    }
    console.log("=====================================");

    setSchedule(newSchedule);
    setActiveSection(2);

    // Плавный скролл ко второй секции
    setTimeout(() => {
      const sectionTwo = document.querySelector(".snap-section:nth-child(2)");
      if (sectionTwo) {
        sectionTwo.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  const updateCell = (employeeId, date, shiftType) => {
    setSchedule((prev) => ({
      ...prev,
      [`${employeeId}-${date}`]: shiftType,
    }));
  };

  const addEmployee = (name) => {
    const newId = Math.max(...employees.map((e) => e.id), 0) + 1;
    setEmployees([...employees, { id: newId, name }]);
  };

  const removeEmployee = (id) => {
    setEmployees(employees.filter((e) => e.id !== id));
    const updatedWishesByMonth = {};
    Object.keys(wishesByMonth).forEach((month) => {
      updatedWishesByMonth[month] = wishesByMonth[month].filter((w) => w.employeeId !== id);
    });
    setWishesByMonth(updatedWishesByMonth);
  };

  const addWish = (employeeId, startDate, endDate, shiftType) => {
    const newId = Date.now() + Math.random();
    const newWish = {
      id: newId,
      employeeId,
      startDate,
      endDate,
      shiftType,
    };
    setWishes([...wishes, newWish]);
  };

  const removeWish = (id) => {
    setWishes(wishes.filter((w) => w.id !== id));
  };

  return (
    <div className="app">
      <div className="snap-container">
        <section className="snap-section">
          <SectionOne
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            maxShiftsInRow={maxShiftsInRow}
            setMaxShiftsInRow={setMaxShiftsInRow}
            forbiddenDays={forbiddenDays}
            setForbiddenDays={setForbiddenDays}
            employees={employees}
            addEmployee={addEmployee}
            removeEmployee={removeEmployee}
            wishes={wishes}
            addWish={addWish}
            removeWish={removeWish}
            onBuildSchedule={buildSchedule}
          />
        </section>
        <section className="snap-section">
          <SectionTwo employees={employees} schedule={schedule} onUpdateCell={updateCell} currentMonth={currentMonth} />
        </section>
        <section className="snap-section">
          <SectionThree />
        </section>
      </div>
    </div>
  );
}

export default App;
