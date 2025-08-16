function addExam() {
    const examName = document.getElementById('examName').value.trim();
    const examDate = document.getElementById('examDate').value;
    const topics = document.getElementById('topics').value.split(',').map(t => t.trim()).filter(Boolean);
    const subtopics = document.getElementById('subtopics').value.split(',').map(s => s.trim()).filter(Boolean);
    const timeTopic = `${document.getElementById('timeTopic').value || 0}h ${document.getElementById('timeTopicMin').value || 0}m`;
    const timeSubtopic = `${document.getElementById('timeSubtopic').value || 0}h ${document.getElementById('timeSubtopicMin').value || 0}m`;

    if (!examName || !examDate || topics.length === 0) {
        alert("Please fill all required fields.");
        return;
    }

    const plan = {
        id: Date.now(),
        examName,
        examDate,
        topics,
        subtopics,
        timeTopic,
        timeSubtopic
    };

    let plans = JSON.parse(localStorage.getItem('studyPlans')) || [];
    plans.push(plan);
    localStorage.setItem('studyPlans', JSON.stringify(plans));

    alert("Study Plan Added!");
    generateFlowchart(plan);
}

function generateFlowchart(plan) {
    const output = document.getElementById('output');
    let mermaidCode = `graph TD\n`;

    plan.topics.forEach(topic => {
        mermaidCode += `    ${topic.replace(/\s+/g, "_")}["📘 ${topic} - ${plan.timeTopic}"] --> examNode\n`;
        plan.subtopics.forEach(sub => {
            mermaidCode += `    ${sub.replace(/\s+/g, "_")}["🔹 ${sub} - ${plan.timeSubtopic}"] --> ${topic.replace(/\s+/g, "_")}\n`;
        });
    });

    const daysLeft = Math.ceil((new Date(plan.examDate) - new Date()) / (1000 * 60 * 60 * 24));
    mermaidCode += `    examNode["📅 ${plan.examName} - ${plan.examDate}<br>(${daysLeft} days left)"]\n`;

    output.innerHTML = `<div class="mermaid">${mermaidCode}</div>`;
    mermaid.init(undefined, output.querySelectorAll(".mermaid"));
}

function showPreviousPlans() {
    const container = document.getElementById('previousPlans');
    let plans = JSON.parse(localStorage.getItem('studyPlans')) || [];

    container.style.display = "block"; // show only when button clicked
    container.innerHTML = "<h3>Previous Study Plans</h3>";

    if (plans.length === 0) {
        container.innerHTML += "<p>No plans found.</p>";
        return;
    }

    plans.forEach(plan => {
        let daysLeft = Math.ceil((new Date(plan.examDate) - new Date()) / (1000 * 60 * 60 * 24));
        let card = document.createElement('div');
        card.className = 'plan-card';
        card.innerHTML = `
            <strong>${plan.examName}</strong> - ${plan.examDate} (${daysLeft} days left)<br>
            <span class="icon">📘</span>Study Topics: ${plan.topics.join(', ')}<br>
            <span class="icon">🔹</span>Sub-topics: ${plan.subtopics.join(', ')}<br>
            <span class="icon">⏳</span>${plan.timeTopic} per topic<br>
            <span class="icon">⏱️</span>${plan.timeSubtopic} per sub-topic<br>
            <button class="delete-btn" onclick="deletePlan(${plan.id})">Delete</button>
        `;
        container.appendChild(card);
    });
}

function deletePlan(id) {
    let plans = JSON.parse(localStorage.getItem('studyPlans')) || [];
    plans = plans.filter(p => p.id !== id);
    localStorage.setItem('studyPlans', JSON.stringify(plans));
    alert("Plan Deleted");
    showPreviousPlans();
}
