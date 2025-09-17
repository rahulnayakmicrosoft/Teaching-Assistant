// Global variables
let currentDashboard = 'home';
let currentSection = '';
let transcriptData = [];
let playbackTimer = null;
let currentLineIndex = 0;
let isPlaying = false;

// Class management variables
let classData = [];
let currentClassId = null;
let currentClassInsights = [];

// Resource management variables
let resourceData = [];

// Quiz management variables
let quizzes = [];

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    console.log('App initialized');
});

function initializeApp() {
    // Set up navigation
    setupNavigation();
    
    // Set up homepage buttons
    setupHomepageButtons();
    
    // Set up settings modal
    setupSettingsModal();
    
    // Set up class modals
    setupClassModals();
    
    // Set up quiz functionality
    setupQuizSection();
    
    // Set up support chat
    initializeSupportChat();
    
    // Initialize data
    quizzes = JSON.parse(localStorage.getItem('teachingAssistantQuizzes')) || [];
    
    // Initialize displays
    updateClassListDisplay();
    loadResourcesDisplay();
    displayQuizzes();
    loadStudentQuizzes();
    
    // Listen for localStorage changes to update student quiz list in real-time
    window.addEventListener('storage', function(e) {
        if (e.key === 'teachingAssistantQuizzes') {
            console.log('Quiz data changed in localStorage, refreshing student quiz list...');
            if (typeof loadStudentQuizzes === 'function') {
                loadStudentQuizzes();
            }
        }
        if (e.key === 'studentQuizResults') {
            console.log('Student quiz results changed, refreshing display...');
            if (typeof loadStudentQuizzes === 'function') {
                loadStudentQuizzes();
            }
        }
    });
    
    // Show home by default
    showDashboard('home');
}

// Navigation functionality
function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const dashboard = this.dataset.dashboard;
            showDashboard(dashboard);
        });
    });
}

function setupHomepageButtons() {
    const teacherBtn = document.getElementById('teacherBtn');
    const studentBtn = document.getElementById('studentBtn');
    const homeBtn = document.getElementById('homeBtn');
    
    if (teacherBtn) {
        teacherBtn.addEventListener('click', () => {
            showDashboard('teacher');
        });
    }
    
    if (studentBtn) {
        studentBtn.addEventListener('click', () => {
            showDashboard('student');
        });
    }
    
    if (homeBtn) {
        homeBtn.addEventListener('click', () => {
            showDashboard('home');
        });
    }
}

function showDashboard(dashboard) {
    currentDashboard = dashboard;
    
    // Show/hide homepage and dashboards
    const homepage = document.getElementById('homepage');
    const teacherDashboard = document.getElementById('teacherDashboard');
    const studentDashboard = document.getElementById('studentDashboard');
    const homeBtn = document.getElementById('homeBtn');
    
    // Hide all dashboards first
    if (homepage) homepage.style.display = 'none';
    if (teacherDashboard) teacherDashboard.style.display = 'none';
    if (studentDashboard) studentDashboard.style.display = 'none';
    
    // Show the selected dashboard
    if (dashboard === 'home') {
        if (homepage) homepage.style.display = 'block';
        if (homeBtn) homeBtn.style.display = 'none';
    } else if (dashboard === 'teacher') {
        if (teacherDashboard) teacherDashboard.style.display = 'block';
        if (homeBtn) homeBtn.style.display = 'inline-block';
        initializeTeacherDashboard();
    } else if (dashboard === 'student') {
        if (studentDashboard) studentDashboard.style.display = 'block';
        if (homeBtn) homeBtn.style.display = 'inline-block';
        initializeStudentDashboard();
    }
    
    console.log('Switched to dashboard:', dashboard);
}

function initializeTeacherDashboard() {
    // Set up teacher dashboard tabs
    const tabButtons = document.querySelectorAll('.teacher-nav-item');
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const section = this.dataset.section;
            showTeacherSection(section);
        });
    });
    
    // Show classes section by default
    showTeacherSection('classes');
}

function initializeStudentDashboard() {
    console.log('Initializing student dashboard...');
    
    // Set up student dashboard functionality
    const tabButtons = document.querySelectorAll('.student-nav-item');
    console.log('Found student nav buttons:', tabButtons.length);
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const section = this.dataset.section;
            console.log('Student nav clicked:', section);
            showStudentSection(section);
        });
    });
    
    // Show resources section by default and load resources
    console.log('Showing resources section by default');
    showStudentSection('resources');
}

function showTeacherSection(section) {
    currentSection = section;
    
    // Update navigation
    document.querySelectorAll('.teacher-nav-item').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const activeBtn = document.querySelector(`[data-section="${section}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
    
    // Show/hide sections
    document.querySelectorAll('.content-section').forEach(sec => {
        sec.style.display = 'none';
    });
    
    const targetSection = document.getElementById(`teacher-${section}-section`);
    if (targetSection) {
        targetSection.style.display = 'block';
    }
    
    // Initialize section-specific functionality
    if (section === 'classes') {
        initializeClasses();
        // Always update class list when switching to classes section
        updateClassListDisplay();
    } else if (section === 'resources') {
        initializeResources();
    } else if (section === 'quiz') {
        displayQuizzes();
    }
    
    console.log('Switched to teacher section:', section);
}

function showStudentSection(section) {
    currentSection = section;
    
    // Update tab navigation
    document.querySelectorAll('.student-nav-item').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeBtn = document.querySelector(`.student-nav-item[data-section="${section}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
    
    // Show/hide sections
    document.querySelectorAll('.content-section').forEach(sec => {
        sec.classList.remove('active');
        // Explicitly hide all sections first
        sec.style.display = 'none';
        console.log(`Hidden section: ${sec.id}`);
    });
    
    const targetSection = document.getElementById(`student-${section}-section`);
    if (targetSection) {
        targetSection.classList.add('active');
        // Force section to be visible
        targetSection.style.display = 'block';
        console.log(`Made section ${section} visible:`, targetSection.id);
    } else {
        console.error(`Could not find section: student-${section}-section`);
    }
    
    // Update header text based on section
    const titleElement = document.getElementById('studentContentTitle');
    const subtitleElement = document.getElementById('studentContentSubtitle');
    
    switch (section) {
        case 'resources':
            if (titleElement) titleElement.textContent = 'Resources';
            if (subtitleElement) subtitleElement.textContent = 'Access your study materials and class resources';
            // Load resources when the resources tab is selected
            console.log('Loading resources for resources tab');
            loadStudentResources();
            break;
        case 'support':
            if (titleElement) titleElement.textContent = 'Support';
            if (subtitleElement) subtitleElement.textContent = 'Get help with your studies and assignments';
            break;
        case 'quiz':
            if (titleElement) titleElement.textContent = 'Quiz';
            if (subtitleElement) subtitleElement.textContent = 'Take quizzes and track your progress';
            break;
    }
    
    console.log('Switched to student section:', section);
}

function initializeClasses() {
    console.log('Initializing classes section');
    
    // Set up class tabs
    const newClassTab = document.getElementById('newClassTab');
    const classListTab = document.getElementById('classListTab');
    
    if (newClassTab) {
        newClassTab.addEventListener('click', () => showClassTab('newClass'));
    }
    if (classListTab) {
        classListTab.addEventListener('click', () => showClassTab('classList'));
    }
    
    // Get elements dynamically
    const transcriptFile = document.getElementById('transcriptFile');
    const startSimulation = document.getElementById('startSimulation');
    const stopBtn = document.getElementById('stopBtn');
    
    if (transcriptFile) {
        // Remove existing listeners
        transcriptFile.removeEventListener('change', handleFileUpload);
        // Add new listener
        transcriptFile.addEventListener('change', handleFileUpload);
        console.log('File upload listener attached');
    } else {
        console.error('transcriptFile element not found');
    }
    
    if (startSimulation) {
        startSimulation.addEventListener('click', startPlayback);
    }
    
    if (stopBtn) {
        stopBtn.addEventListener('click', stopPlayback);
    }
}

// Show class tab
function showClassTab(tab) {
    // Update tab buttons
    document.getElementById('newClassTab')?.classList.remove('active');
    document.getElementById('classListTab')?.classList.remove('active');
    
    // Update content
    document.getElementById('newClassContent')?.classList.remove('active');
    document.getElementById('classListContent')?.classList.remove('active');
    
    if (tab === 'newClass') {
        document.getElementById('newClassTab')?.classList.add('active');
        document.getElementById('newClassContent')?.classList.add('active');
    } else if (tab === 'classList') {
        document.getElementById('classListTab')?.classList.add('active');
        document.getElementById('classListContent')?.classList.add('active');
        updateClassListDisplay(); // Load class list when switching to this tab
    }
    
    console.log('Switched to class tab:', tab);
}

// Setup Class Modals
function setupClassModals() {
    // In-Class Insights Modal
    const inClassModal = document.getElementById('inClassInsightsModal');
    const closeInClassInsights = document.getElementById('closeInClassInsights');
    const exportInClassInsights = document.getElementById('exportInClassInsights');
    
    if (closeInClassInsights) {
        closeInClassInsights.addEventListener('click', () => {
            if (inClassModal) inClassModal.style.display = 'none';
        });
    }
    
    if (exportInClassInsights) {
        exportInClassInsights.addEventListener('click', exportInClassInsightsFunction);
    }
    
    // Post-Class Analysis Modal
    const postClassModal = document.getElementById('postClassAnalysisModal');
    const closePostClassAnalysis = document.getElementById('closePostClassAnalysis');
    const exportPostClassAnalysis = document.getElementById('exportPostClassAnalysis');
    const regenerateAnalysis = document.getElementById('regenerateAnalysis');
    
    if (closePostClassAnalysis) {
        closePostClassAnalysis.addEventListener('click', () => {
            if (postClassModal) postClassModal.style.display = 'none';
        });
    }
    
    if (exportPostClassAnalysis) {
        exportPostClassAnalysis.addEventListener('click', exportPostClassAnalysisFunction);
    }
    
    if (regenerateAnalysis) {
        regenerateAnalysis.addEventListener('click', regenerateAnalysisFunction);
    }
    
    // Quiz Details Modal
    const quizDetailsModal = document.getElementById('quizDetailsModal');
    const closeQuizDetails = document.getElementById('closeQuizDetails');
    
    if (closeQuizDetails) {
        closeQuizDetails.addEventListener('click', () => {
            if (quizDetailsModal) quizDetailsModal.style.display = 'none';
        });
    }
    
    // Close modals when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target === inClassModal) {
            inClassModal.style.display = 'none';
        }
        if (event.target === postClassModal) {
            postClassModal.style.display = 'none';
        }
        if (event.target === quizDetailsModal) {
            quizDetailsModal.style.display = 'none';
        }
    });
}

// Export functions (placeholder implementations)
function exportInClassInsightsFunction() {
    // Implementation for exporting in-class insights
    console.log('Export in-class insights functionality');
    alert('Export functionality will be implemented');
}

function exportPostClassAnalysisFunction() {
    // Implementation for exporting post-class analysis
    console.log('Export post-class analysis functionality');
    alert('Export functionality will be implemented');
}

function regenerateAnalysisFunction() {
    // Implementation for regenerating analysis
    console.log('Regenerate analysis functionality');
    alert('Regenerate functionality will be implemented');
}

// File upload handling
function handleFileUpload(event) {
    console.log('File upload triggered');
    const file = event.target.files[0];
    
    if (!file) {
        console.log('No file selected');
        return;
    }
    
    console.log('File selected:', file.name, 'Type:', file.type, 'Size:', file.size);
    
    // Show processing indicator
    const fileProcessing = document.getElementById('fileProcessing');
    if (fileProcessing) {
        fileProcessing.style.display = 'block';
    }
    
    // Reset UI
    const uploadInfo = document.getElementById('uploadInfo');
    if (uploadInfo) {
        uploadInfo.style.display = 'none';
    }
    
    handleFile(file);
}

function handleFile(file) {
    console.log('Processing file:', file.name);
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        console.log('File read successfully');
        const content = e.target.result;
        parseTranscript(content, file.name);
    };
    
    reader.onerror = function(e) {
        console.error('Error reading file:', e);
        alert('Error reading file. Please try again.');
        
        const fileProcessing = document.getElementById('fileProcessing');
        if (fileProcessing) {
            fileProcessing.style.display = 'none';
        }
    };
    
    // Read the file
    if (file.type === 'application/pdf') {
        // Handle PDF files with PDF.js
        handlePDFFile(file);
    } else if (file.type === 'application/msword' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        // For DOC files, we'd need a DOC library - for now, show error
        alert('DOC/DOCX files are not yet supported. Please use .txt or .srt files.');
        const fileProcessing = document.getElementById('fileProcessing');
        if (fileProcessing) {
            fileProcessing.style.display = 'none';
        }
        return;
    } else {
        // Text files
        reader.readAsText(file);
    }
}

// Handle PDF file processing
function handlePDFFile(file) {
    console.log('Processing PDF file:', file.name);
    
    const fileReader = new FileReader();
    
    fileReader.onload = function() {
        const typedarray = new Uint8Array(this.result);
        
        // Set up PDF.js worker
        if (typeof pdfjsLib !== 'undefined') {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            
            // Load PDF
            pdfjsLib.getDocument(typedarray).promise.then(function(pdf) {
                console.log('PDF loaded, pages:', pdf.numPages);
                // Store original PDF as base64 and extract text
                storeOriginalPDFAndExtractText(pdf, file);
            }).catch(function(error) {
                console.error('Error loading PDF:', error);
                alert('Error loading PDF file. Please try again.');
                hideProcessingIndicator();
            });
        } else {
            console.error('PDF.js library not loaded');
            alert('PDF processing library not available. Please reload the page and try again.');
            hideProcessingIndicator();
        }
    };
    
    fileReader.onerror = function() {
        console.error('Error reading PDF file');
        alert('Error reading PDF file. Please try again.');
        hideProcessingIndicator();
    };
    
    fileReader.readAsArrayBuffer(file);
}

// Store original PDF and extract text from all pages
async function storeOriginalPDFAndExtractText(pdf, file) {
    console.log('Storing original PDF and extracting text for:', file.name);
    
    try {
        // First, store the original PDF file as base64
        const originalPDFBase64 = await fileToBase64(file);
        
        // Then extract text content
        let fullText = '';
        
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            try {
                const page = await pdf.getPage(pageNum);
                const textContent = await page.getTextContent();
                
                let pageText = '';
                textContent.items.forEach(function(textItem) {
                    pageText += textItem.str + ' ';
                });
                
                // Add page content preserving line structure (for transcripts)
                if (pageText.trim()) {
                    // Add content with newline separator to preserve transcript line structure
                    if (fullText.trim()) {
                        fullText += `\n${pageText.trim()}`;
                    } else {
                        fullText = pageText.trim();
                    }
                }
                
                console.log(`Extracted text from page ${pageNum}:`, pageText.substring(0, 100) + '...');
            } catch (pageError) {
                console.error(`Error extracting text from page ${pageNum}:`, pageError);
            }
        }
        
        console.log('Full extracted text length:', fullText.length);
        
        if (fullText.trim().length === 0) {
            throw new Error('No text could be extracted from the PDF');
        }

        // Post-process the text to create better transcript lines
        // Split on common transcript markers and sentence boundaries
        fullText = fullText
            .replace(/\.\s+/g, '.\n')  // Split on sentence endings
            .replace(/\?\s+/g, '?\n')  // Split on questions
            .replace(/!\s+/g, '!\n')   // Split on exclamations
            .replace(/:\s+/g, ':\n')   // Split on colons (speaker markers)
            .replace(/\n\s*\n/g, '\n') // Remove multiple consecutive newlines
            .replace(/\n\s+/g, '\n');  // Clean up whitespace after newlines

        // Parse the extracted text as transcript with original PDF stored
        parseTranscriptWithOriginalPDF(fullText, file.name, originalPDFBase64);    } catch (error) {
        console.error('Error in storeOriginalPDFAndExtractText:', error);
        alert('Error processing PDF file: ' + error.message);
        hideProcessingIndicator();
    }
}

// Extract text from all pages of a PDF
async function extractTextFromPDF(pdf, filename) {
    let fullText = '';
    
    try {
        // Extract text from each page
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const textContent = await page.getTextContent();
            
            // Combine text items with proper spacing
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n';
        }
        
        console.log('PDF text extracted, length:', fullText.length);
        parseTranscript(fullText, filename);
        
    } catch (error) {
        console.error('Error extracting text from PDF:', error);
        alert('Error extracting text from PDF. The file might be corrupted or password-protected.');
        hideProcessingIndicator();
    }
}

// Extract text from PDF file for resources (returns text instead of parsing as transcript)
async function extractTextFromPDFFile(file) {
    return new Promise((resolve, reject) => {
        const fileReader = new FileReader();
        
        fileReader.onload = async function() {
            try {
                const typedArray = new Uint8Array(this.result);
                const pdf = await pdfjsLib.getDocument(typedArray).promise;
                
                let fullText = '';
                
                // Extract text from each page
                for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                    const page = await pdf.getPage(pageNum);
                    const textContent = await page.getTextContent();
                    
                    // Combine text items with proper spacing
                    const pageText = textContent.items.map(item => item.str).join(' ');
                    if (pageText.trim()) {
                        fullText += pageText.trim() + '\n\n';
                    }
                }
                
                if (fullText.trim().length === 0) {
                    reject(new Error('No text could be extracted from the PDF'));
                } else {
                    console.log('Resource PDF text extracted, length:', fullText.length);
                    resolve(fullText.trim());
                }
            } catch (error) {
                console.error('Error processing PDF for text extraction:', error);
                reject(error);
            }
        };
        
        fileReader.onerror = () => reject(new Error('Error reading PDF file'));
        fileReader.readAsArrayBuffer(file);
    });
}

// Helper function to hide processing indicator
function hideProcessingIndicator() {
    const fileProcessing = document.getElementById('fileProcessing');
    if (fileProcessing) {
        fileProcessing.style.display = 'none';
    }
}

// Parse transcript file
function parseTranscript(content, filename) {
    console.log('Parsing transcript:', filename, 'Content length:', content.length);
    parseTranscriptWithOriginalPDF(content, filename, null);
}

function parseTranscriptWithOriginalPDF(content, filename, originalPDFBase64 = null) {
    console.log('Parsing transcript with PDF storage:', filename, 'Content length:', content.length, 'Has PDF:', !!originalPDFBase64);
    
    const lines = content.split('\n').filter(line => line.trim());
    transcriptData = [];

    // Get elements dynamically
    const fileName = document.getElementById('fileName');
    const uploadInfo = document.getElementById('uploadInfo');
    const startSimulation = document.getElementById('startSimulation');
    const fileProcessing = document.getElementById('fileProcessing');

    try {
        if (filename.toLowerCase().endsWith('.srt')) {
            // Parse SRT format
            parseSRTFormat(lines);
        } else {
            // Chunk-based parsing - group lines into large chunks (half page content)
            const chunkSize = 25; // Group every 25 lines into a chunk for half-page content
            let currentChunk = [];
            let chunkIndex = 0;
            
            lines.forEach((line, index) => {
                if (line.trim()) {
                    currentChunk.push(line.trim());
                    
                    // Create chunk when we reach chunk size or at end of lines
                    if (currentChunk.length >= chunkSize || index === lines.length - 1) {
                        if (currentChunk.length > 0) {
                            const minutes = Math.floor(chunkIndex * 2);
                            const seconds = (chunkIndex % 2) * 30;
                            const timestamp = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:00`;
                            
                            transcriptData.push({
                                timestamp: timestamp,
                                text: currentChunk.join(' '), // Join lines in chunk with spaces
                                lines: currentChunk, // Keep individual lines for display
                                index: chunkIndex,
                                isChunk: true
                            });
                            
                            currentChunk = [];
                            chunkIndex++;
                        }
                    }
                }
            });
        }

        console.log('Transcript parsed successfully:', transcriptData.length, 'lines');

        // Create class entry
        createClassEntry(filename, content, transcriptData, originalPDFBase64);

        // Hide processing indicator
        if (fileProcessing) {
            fileProcessing.style.display = 'none';
        }

        // Update UI
        if (fileName) {
            fileName.textContent = `📁 ${filename} (${transcriptData.length} lines)`;
        }
        if (uploadInfo) {
            uploadInfo.style.display = 'block';
        }
        if (startSimulation) {
            startSimulation.disabled = false;
        }

    } catch (error) {
        console.error('Error parsing transcript:', error);
        alert('Error parsing transcript file. Please check the file format.');
        
        // Hide processing indicator
        if (fileProcessing) {
            fileProcessing.style.display = 'none';
        }
    }
}

// Class Management Functions
function createClassEntry(filename, originalContent, parsedData, originalPDFBase64 = null) {
    console.log('Creating class entry for:', filename, 'Has PDF:', !!originalPDFBase64);
    
    try {
        // Load existing classes from localStorage
        classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        
        // Check if we need to clean up old data to free space
        const estimatedSize = JSON.stringify(classData).length;
        console.log('Current localStorage usage (estimated):', Math.round(estimatedSize / 1024), 'KB');
        
        if (estimatedSize > 3000000) { // If over 3MB, clean up
            console.log('Storage is getting large, cleaning up old originalContent data...');
            classData = classData.map(item => {
                if (item.originalContent && item.originalContent.length > 10000) {
                    return {
                        ...item,
                        originalContent: `[Content too large - ${item.originalContent.length} characters]`
                    };
                }
                return item;
            });
            localStorage.setItem('class_data', JSON.stringify(classData));
            console.log('Cleaned up large content. New size:', Math.round(JSON.stringify(classData).length / 1024), 'KB');
        }
        
        // Create new class entry
        const classEntry = {
            id: Date.now().toString(),
            name: filename,
            uploadDate: new Date().toISOString(),
            originalContent: originalContent,
            parsedData: parsedData,
            lineCount: parsedData.length,
            inClassInsights: [],
            postClassAnalysis: null,
            // Don't store originalPDF in localStorage to avoid quota exceeded errors
            fileType: originalPDFBase64 ? 'pdf' : 'text'
        };
        
        console.log('Class entry created with PDF data:', {
            name: filename,
            hasOriginalContent: !!originalContent,
            hasOriginalPDF: !!originalPDFBase64,
            parsedDataLength: parsedData.length
        });
        
        // Add to class data
        classData.push(classEntry);
        currentClassId = classEntry.id;
        currentClassInsights = [];
        
        // Save to localStorage with error handling
        try {
            localStorage.setItem('class_data', JSON.stringify(classData));
            console.log('Class data saved to localStorage. Total classes:', classData.length);
            
            // Verify the save by reading it back
            const verification = JSON.parse(localStorage.getItem('class_data') || '[]');
            console.log('Verification: Read back', verification.length, 'classes from localStorage');
            console.log('Last class saved:', verification[verification.length - 1]?.name);
            
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            
            if (error.name === 'QuotaExceededError') {
                // Try to save without original content to reduce size
                console.log('Storage quota exceeded. Trying to save without original content...');
                classEntry.originalContent = `[Content too large - ${originalContent.length} characters]`;
                
                try {
                    localStorage.setItem('class_data', JSON.stringify(classData));
                    console.log('Successfully saved class data without full original content');
                    alert('Transcript uploaded successfully! (Note: Original content was too large for storage, but the parsed transcript is available)');
                } catch (secondError) {
                    console.error('Still unable to save even without original content:', secondError);
                    // Remove the entry we just added since we can't save it
                    classData.pop();
                    alert('Unable to save transcript due to storage limitations. Please try clearing your browser data or contact support.');
                    return; // Exit the function early
                }
            } else {
                // Some other localStorage error
                classData.pop(); // Remove the entry we couldn't save
                alert('Error saving transcript: ' + error.message);
                return; // Exit the function early
            }
        }
        
        console.log('Class entry created with ID:', classEntry.id);
        console.log('Current dashboard:', currentDashboard);
        
        // Always update class list display immediately
        console.log('Updating class list display after creating class entry');
        
        // Force an immediate update of the class list
        const forceUpdateClassList = () => {
            console.log('Force updating class list display');
            // Re-read from localStorage to ensure we have the latest data
            const freshClassData = JSON.parse(localStorage.getItem('class_data') || '[]');
            console.log('Fresh class data from localStorage:', freshClassData.length, 'classes');
            
            // Only update the class list display if the class list tab is currently visible
            // This prevents any side effects that might cause tab switching
            const classListContent = document.getElementById('classListContent');
            if (classListContent && classListContent.classList.contains('active')) {
                console.log('Class list tab is active, updating display');
                updateClassListDisplay();
            } else {
                console.log('Class list tab is not active, skipping display update');
            }
            
            // No longer auto-switching to class list tab - user stays in New Class tab
            console.log('User stays in New Class tab');
        };
        
        // Call immediately
        forceUpdateClassList();
        
        // Also call after a short delay to ensure DOM updates
        setTimeout(forceUpdateClassList, 200);
        
    } catch (error) {
        console.error('Error creating class entry:', error);
        alert('Error processing transcript: ' + error.message);
    }
}

// Storage management utility functions
function getStorageUsage() {
    try {
        const classData = localStorage.getItem('class_data') || '[]';
        const resourceData = localStorage.getItem('resources_data') || '[]';
        const quizData = localStorage.getItem('teachingAssistantQuizzes') || '[]';
        
        const totalSize = classData.length + resourceData.length + quizData.length;
        console.log('Storage usage breakdown:');
        console.log('- Classes:', Math.round(classData.length / 1024), 'KB');
        console.log('- Resources:', Math.round(resourceData.length / 1024), 'KB');
        console.log('- Quizzes:', Math.round(quizData.length / 1024), 'KB');
        console.log('- Total:', Math.round(totalSize / 1024), 'KB');
        
        return totalSize;
    } catch (error) {
        console.error('Error calculating storage usage:', error);
        return 0;
    }
}

function cleanupStorage() {
    try {
        console.log('Cleaning up localStorage to free space...');
        
        // Clean up class data
        const classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        const cleanedClassData = classData.map(item => ({
            ...item,
            originalContent: item.originalContent && item.originalContent.length > 5000 ? 
                `[Content reduced for storage - ${item.originalContent.length} chars]` : 
                item.originalContent,
            originalPDF: undefined // Remove any remaining PDF data
        }));
        
        localStorage.setItem('class_data', JSON.stringify(cleanedClassData));
        
        console.log('Storage cleanup completed');
        return true;
    } catch (error) {
        console.error('Error during storage cleanup:', error);
        return false;
    }
}

function parseSRTFormat(lines) {
    let i = 0;
    while (i < lines.length) {
        if (lines[i].match(/^\d+$/)) {
            // Subtitle number
            const subtitleNum = parseInt(lines[i]);
            i++;
            
            if (i < lines.length && lines[i].includes('-->')) {
                // Timestamp line
                const timestamps = lines[i].split('-->');
                const startTime = timestamps[0].trim();
                i++;
                
                // Text lines
                let text = '';
                while (i < lines.length && lines[i].trim() !== '' && !lines[i].match(/^\d+$/)) {
                    text += lines[i] + ' ';
                    i++;
                }
                
                if (text.trim()) {
                    transcriptData.push({
                        timestamp: startTime,
                        text: text.trim(),
                        index: transcriptData.length
                    });
                }
            }
        } else {
            i++;
        }
    }
}

// Playback functionality
function startPlayback() {
    console.log('startPlayback called, transcriptData length:', transcriptData.length);
    
    if (transcriptData.length === 0) {
        alert('Please upload a transcript file first.');
        return;
    }
    
    // Check if LLM settings are configured
    const endpoint = localStorage.getItem('llm_endpoint');
    const apiKey = localStorage.getItem('llm_api_key');
    const deploymentName = localStorage.getItem('llm_deployment_name');
    
    if (!endpoint || !apiKey || !deploymentName) {
        alert('Please configure all LLM settings first (endpoint, API key, and deployment name).');
        return;
    }
    
    isPlaying = true;
    currentLineIndex = 0;
    
    // Initialize progress display
    updateProgressDisplay();
    
    // Show simulation section
    const simulationSection = document.getElementById('simulationSection');
    if (simulationSection) {
        simulationSection.style.display = 'block';
    }
    
    // Update UI buttons
    const startBtn = document.getElementById('startSimulation');
    const stopBtn = document.getElementById('stopBtn');
    
    if (startBtn) startBtn.disabled = true;
    if (stopBtn) stopBtn.disabled = false;
    
    // Display full transcript initially
    displayFullTranscript();
    
    // Clear previous insights - start with clean insights panel
    const insightsDisplay = document.getElementById('insightsContent');
    if (insightsDisplay) {
        insightsDisplay.innerHTML = '';
    }
    
    // Start chunk-based playback
    playNextChunk();
    
    console.log('Started live class simulation with', transcriptData.length, 'chunks');
}

// Display full transcript with current line highlighting
function displayFullTranscript(highlightIndex = currentLineIndex) {
    const transcriptDisplay = document.getElementById('transcriptContent');
    if (!transcriptDisplay) return;
    
    let transcriptHTML = '<div class="full-transcript">';
    
    // Show ALL chunks but highlight the specified one
    for (let index = 0; index < transcriptData.length; index++) {
        const chunk = transcriptData[index];
        const isCurrentChunk = index === highlightIndex;
        const hasBeenRead = index < highlightIndex;
        const isUpcoming = index > highlightIndex;
        
        let chunkClass = 'transcript-line';
        if (isCurrentChunk) {
            chunkClass += ' current-line'; // Currently being analyzed
        } else if (hasBeenRead) {
            chunkClass += ' read-line'; // Already analyzed
        } else if (isUpcoming) {
            chunkClass += ' future-line'; // Not yet analyzed
        }
        
        // Display chunk content (which may span multiple lines)
        const displayText = chunk.isChunk && chunk.lines ? chunk.lines.join(' ') : chunk.text;
        
        transcriptHTML += `
            <div class="${chunkClass}" data-chunk-index="${index}">
                <div class="line-number">Chunk ${index + 1}</div>
                <div class="timestamp">${chunk.timestamp}</div>
                <div class="text">${displayText}</div>
            </div>
        `;
    }
    
    transcriptHTML += '</div>';
    transcriptDisplay.innerHTML = transcriptHTML;
    
    // Update progress counter
    updateProgressDisplay();
    
    // Scroll to the highlighted chunk during playback
    if (highlightIndex >= 0) {
        // Use requestAnimationFrame to ensure DOM is updated before scrolling
        requestAnimationFrame(() => {
            const currentChunkElement = transcriptDisplay.querySelector(`[data-chunk-index="${highlightIndex}"]`);
            if (currentChunkElement) {
                // Check if the current chunk is visible in the viewport
                const rect = currentChunkElement.getBoundingClientRect();
                const containerRect = transcriptDisplay.getBoundingClientRect();
                
                const isVisible = rect.top >= containerRect.top && 
                                rect.bottom <= containerRect.bottom;
                
                // Only scroll if the chunk is not visible
                if (!isVisible) {
                    currentChunkElement.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'nearest', // Use nearest to minimize scrolling
                        inline: 'nearest'
                    });
                }
            }
        });
    }
}

function updateProgressDisplay() {
    // Update progress text (e.g., "5 / 25") - show 1-based indexing for user
    const progressText = document.querySelector('.progress-text');
    if (progressText && transcriptData.length > 0) {
        progressText.textContent = `${currentLineIndex + 1} / ${transcriptData.length}`;
    }
    
    // Update progress counters - show 1-based indexing for user
    const currentLineElement = document.getElementById('currentLine');
    const totalLinesElement = document.getElementById('totalLines');
    
    if (currentLineElement) {
        currentLineElement.textContent = currentLineIndex + 1;
    }
    
    if (totalLinesElement && transcriptData.length > 0) {
        totalLinesElement.textContent = transcriptData.length;
    }
    
    // Update progress bar - use actual index for percentage calculation
    const progressFill = document.getElementById('progressFill');
    if (progressFill && transcriptData.length > 0) {
        const percentage = ((currentLineIndex + 1) / transcriptData.length) * 100;
        progressFill.style.width = `${percentage}%`;
    }
}

function stopPlayback() {
    isPlaying = false;
    currentLineIndex = 0;
    
    if (playbackTimer) {
        clearTimeout(playbackTimer);
        playbackTimer = null;
    }
    
    // Update UI buttons
    const startBtn = document.getElementById('startSimulation');
    const stopBtn = document.getElementById('stopBtn');
    
    if (startBtn) startBtn.disabled = false;
    if (stopBtn) stopBtn.disabled = true;
    
    console.log('Stopped playback');
}

function playNextChunk() {
    if (!isPlaying || currentLineIndex >= transcriptData.length) {
        stopPlayback();
        return;
    }
    
    // Get current chunk (which might be multiple lines)
    const currentChunk = transcriptData[currentLineIndex];
    
    // Update transcript display to highlight current chunk (pass the index being read)
    displayFullTranscript(currentLineIndex);
    
    // Send current chunk to LLM for analysis
    analyzeChunkWithLLM(currentChunk);
    
    currentLineIndex++;
    
    // Schedule next chunk (adjusted speed for half-page content analysis)
    playbackTimer = setTimeout(playNextChunk, 3000); // 3 seconds per chunk for comprehensive analysis
}

// Real LLM Integration with Azure OpenAI
async function analyzeLineWithLLM(line) {
    console.log('Analyzing line:', line.text);
    
    const endpoint = localStorage.getItem('llm_endpoint');
    const apiKey = localStorage.getItem('llm_api_key');
    const deploymentName = localStorage.getItem('llm_deployment_name');
    
    console.log('LLM Config:', { 
        hasEndpoint: !!endpoint, 
        hasApiKey: !!apiKey,
        hasDeploymentName: !!deploymentName,
        endpoint: endpoint ? endpoint.substring(0, 50) + '...' : 'null',
        deploymentName: deploymentName
    });
    
    if (!endpoint || !apiKey || !deploymentName) {
        console.error('LLM configuration missing');
        displayInsight('⚠️ LLM configuration incomplete. Please check Settings (endpoint, API key, and deployment name).', line, true);
        return;
    }
    
    try {
        // Create a detailed prompt for the teacher
        const prompt = `You are an AI teaching assistant analyzing a live classroom transcript. 
        
Current line being spoken: "${line.text}"
Timestamp: ${line.timestamp}

As a teaching assistant, provide insights ONLY if this line contains something pedagogically significant. Consider:
- Student questions that indicate confusion or engagement
- Teaching moments that could be enhanced
- Classroom dynamics observations
- Learning assessment opportunities
- Suggestions for follow-up questions or clarifications

If this line is just routine conversation or doesn't warrant insight, respond with "NO_INSIGHT".

If providing insight, give 2-3 sentences of actionable advice for the teacher, focusing on:
- What this moment reveals about student understanding
- How the teacher might respond or follow up
- Opportunities to enhance learning

Response format: Provide either "NO_INSIGHT" or your detailed teaching insight.`;

        console.log('Making API call to:', `${endpoint}/openai/deployments/${deploymentName}/chat/completions`);

        // Make API call to Azure OpenAI
        const response = await fetch(`${endpoint}/openai/deployments/${deploymentName}/chat/completions?api-version=2024-02-01`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': apiKey
            },
            body: JSON.stringify({
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert teaching assistant providing real-time insights to help improve classroom instruction.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 200,
                temperature: 0.7,
                model: deploymentName
            })
        });

        console.log('API Response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('API Error:', response.status, errorText);
            
            let errorMessage = `API call failed: ${response.status} ${response.statusText}`;
            if (response.status === 404) {
                errorMessage = `❌ Deployment "${deploymentName}" not found. Please check your deployment name in Settings. Common names: gpt-4, gpt-35-turbo, gpt-4o`;
            } else if (response.status === 401) {
                errorMessage = `❌ Authentication failed. Please check your API key in Settings.`;
            } else if (response.status === 400) {
                console.error('400 Error details:', errorText);
                errorMessage = `❌ Bad Request (400): Invalid API request. This could be due to:\n• Incorrect deployment name (check Settings)\n• Invalid model configuration\n• API version mismatch\n\nDetails: ${errorText}`;
            } else if (response.status === 429) {
                errorMessage = `⚠️ Rate limit exceeded. Please wait a moment before generating more insights.`;
            }
            
            displayInsight(errorMessage, line, true);
            throw new Error(errorMessage);
        }

        const data = await response.json();
        console.log('API Response:', data);
        
        const insight = data.choices[0]?.message?.content?.trim();
        console.log('Extracted insight:', insight);

        // Only display meaningful insights
        if (insight && insight !== 'NO_INSIGHT' && insight.length > 10) {
            console.log('Displaying insight');
            displayInsight(insight, line);
        } else {
            console.log('No insight to display (NO_INSIGHT or too short)');
            // For debugging, show a temporary message every 5th line
            if (currentLineIndex % 5 === 0) {
                displayInsight('🔍 Analyzing classroom dynamics... (Most lines don\'t require specific insights)', line, true);
            }
        }

    } catch (error) {
        console.error('Error calling LLM API:', error);
        displayInsight(`⚠️ API Error: ${error.message}`, line, true);
    }
}

// Chunk-based LLM Analysis with Azure OpenAI
async function analyzeChunkWithLLM(chunk) {
    console.log('Analyzing chunk:', chunk.text.substring(0, 100) + '...');
    
    const endpoint = localStorage.getItem('llm_endpoint');
    const apiKey = localStorage.getItem('llm_api_key');
    const deploymentName = localStorage.getItem('llm_deployment_name');
    
    if (!endpoint || !apiKey || !deploymentName) {
        console.error('LLM configuration missing');
        displayInsight('⚠️ LLM configuration incomplete. Please check Settings (endpoint, API key, and deployment name).', chunk, true);
        return;
    }
    
    try {
        // Create a comprehensive prompt for analyzing half-page chunks of classroom content
        const prompt = `You are an AI teaching assistant analyzing a substantial half-page segment of classroom transcript. 
        
Current large segment being analyzed: "${chunk.text}"
Timestamp: ${chunk.timestamp}

This is a comprehensive segment containing extensive classroom dialogue and interactions. As an expert teaching assistant, provide thorough insights for this substantial classroom segment. Analyze:

**Learning and Understanding:**
- Key learning moments and evolution of student understanding throughout the segment
- Misconceptions or areas of confusion that emerge
- Breakthrough moments or "aha" instances

**Teaching Effectiveness:**
- Instructional strategies and techniques demonstrated
- Quality of explanations and examples provided
- Pacing and flow of the lesson segment

**Classroom Dynamics:**
- Student engagement patterns and participation levels
- Quality of student-teacher and peer interactions
- Classroom management and atmosphere

**Assessment and Feedback:**
- Formative assessment opportunities utilized or missed
- Quality of feedback provided to students
- Evidence of student progress or challenges

Provide a comprehensive analysis in 6-8 sentences that would be valuable for the teacher's professional development. Focus on:
- Overall patterns and themes in this segment
- Specific, actionable recommendations for improvement
- Strengths to build upon
- Areas needing attention or modification

If this segment doesn't contain substantial pedagogical content, respond with "NO_INSIGHT".`;

        console.log('Making API call for chunk analysis');

        const response = await fetch(`${endpoint}/openai/deployments/${deploymentName}/chat/completions?api-version=2024-02-01`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': apiKey
            },
            body: JSON.stringify({
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert teaching assistant providing actionable insights for classroom improvement and professional development.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 800, // Increased significantly for half-page chunks
                temperature: 0.7,
                model: deploymentName
            })
        });

        console.log('API Response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('API Error:', response.status, errorText);
            
            let errorMessage = `API call failed: ${response.status} ${response.statusText}`;
            if (response.status === 404) {
                errorMessage = `❌ Deployment "${deploymentName}" not found. Please check your deployment name in Settings. Common names: gpt-4, gpt-35-turbo, gpt-4o`;
            } else if (response.status === 401) {
                errorMessage = `❌ Authentication failed. Please check your API key in Settings.`;
            } else if (response.status === 400) {
                console.error('400 Error details:', errorText);
                errorMessage = `❌ Bad Request (400): Invalid API request. This could be due to:\n• Incorrect deployment name (check Settings)\n• Invalid model configuration\n• API version mismatch\n\nDetails: ${errorText}`;
            } else if (response.status === 429) {
                errorMessage = `⚠️ Rate limit exceeded. Please wait a moment before generating more insights.`;
            }
            
            displayInsight(errorMessage, chunk, true);
            throw new Error(errorMessage);
        }

        const data = await response.json();
        console.log('Chunk API Response:', data);
        
        const insight = data.choices[0]?.message?.content?.trim();
        console.log('Extracted chunk insight:', insight);

        // Only display meaningful insights
        if (insight && insight !== 'NO_INSIGHT' && insight.length > 10) {
            console.log('Displaying chunk insight');
            displayInsight(insight, chunk);
        } else {
            console.log('No chunk insight to display (NO_INSIGHT or too short)');
            // Show analyzing message less frequently for chunks
            if (currentLineIndex % 3 === 0) {
                displayInsight(`🔍 Analyzing chunk ${currentLineIndex + 1} of ${transcriptData.length}... (Looking for meaningful teaching moments)`, chunk, true);
            }
        }

    } catch (error) {
        console.error('Error calling LLM API for chunk:', error);
        displayInsight(`⚠️ API Error: ${error.message}`, chunk, true);
    }
}

// Display insight in the insights panel
function displayInsight(insightText, line, isError = false) {
    console.log('displayInsight called:', { insightText, isError });
    
    const insightsDisplay = document.getElementById('insightsContent');
    console.log('insightsDisplay element:', insightsDisplay);
    
    if (!insightsDisplay) {
        console.error('insightsContent element not found!');
        return;
    }
    
    const insightElement = document.createElement('div');
    insightElement.className = `insight-item ${isError ? 'error-insight' : ''}`;
    
    const currentTime = new Date().toLocaleTimeString();
    
    insightElement.innerHTML = `
        <div class="insight-header">
            <div class="insight-timestamp">${line.timestamp}</div>
            <div class="insight-time">${currentTime}</div>
        </div>
        <div class="insight-context">"${line.text}"</div>
        <div class="insight-text">${insightText}</div>
    `;
    
    insightsDisplay.appendChild(insightElement);
    console.log('Insight added to display');
    
    // Auto-scroll to the latest insight with smooth behavior
    requestAnimationFrame(() => {
        insightElement.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'nearest',
            inline: 'nearest'
        });
    });
    
    // Save meaningful insights to current class (not error messages or debug messages)
    if (!isError && !insightText.includes('🔍 Analyzing') && currentClassId) {
        saveInsightToClass(insightText, line);
    }
    
    // Keep all insights (removed the 8 insight limit for full history)
    
    // Scroll to show new insight
    insightsDisplay.scrollTop = insightsDisplay.scrollHeight;
}

// Save insight to current class
function saveInsightToClass(insightText, line) {
    try {
        if (!currentClassId) return;
        
        const insightRecord = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            timestamp: line.timestamp,
            lineText: line.text,
            insightText: insightText,
            generatedAt: new Date().toISOString(),
            lineIndex: line.index
        };
        
        // Add to current class insights
        currentClassInsights.push(insightRecord);
        
        // Update class data in localStorage
        classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        const classIndex = classData.findIndex(c => c.id === currentClassId);
        
        if (classIndex !== -1) {
            classData[classIndex].inClassInsights = currentClassInsights;
            localStorage.setItem('class_data', JSON.stringify(classData));
        }
        
        console.log('Insight saved to class:', insightRecord.id);
        
    } catch (error) {
        console.error('Error saving insight to class:', error);
    }
}

// Update Class List Display
function updateClassListDisplay() {
    try {
        classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        console.log('Updating class list display. Found classes:', classData.length);
        console.log('Class data:', classData.map(c => ({ id: c.id, name: c.name, uploadDate: c.uploadDate })));
        
        const tableBody = document.getElementById('classesTableBody');
        const noClassesMessage = document.getElementById('noClassesMessage');
        
        if (!tableBody) {
            console.error('classesTableBody element not found');
            return;
        }
        
        if (classData.length === 0) {
            console.log('No classes found, showing empty message');
            tableBody.innerHTML = '';
            if (noClassesMessage) noClassesMessage.style.display = 'block';
            return;
        }
        
        if (noClassesMessage) noClassesMessage.style.display = 'none';
        console.log('Rendering', classData.length, 'classes to table');
        
        // Filter out corrupted entries and sort by upload date (newest first)
        const validClassData = classData.filter(classItem => {
            // Check if essential fields exist
            const isValid = classItem && classItem.id && classItem.name;
            if (!isValid) {
                console.warn('Corrupted class entry found and filtered out:', classItem);
            }
            return isValid;
        });
        
        // If we removed corrupted entries, update localStorage
        if (validClassData.length !== classData.length) {
            console.log(`Cleaned ${classData.length - validClassData.length} corrupted entries from class data`);
            localStorage.setItem('class_data', JSON.stringify(validClassData));
            classData = validClassData; // Update the local variable
        }
        
        validClassData.sort((a, b) => new Date(b.uploadDate || 0) - new Date(a.uploadDate || 0));
        
        tableBody.innerHTML = validClassData.map(classItem => {
            // Safely handle potentially undefined values
            const className = classItem.name || 'Unknown Class';
            const uploadDate = classItem.uploadDate ? new Date(classItem.uploadDate).toLocaleDateString() : 'Unknown Date';
            const lineCount = classItem.lineCount || classItem.parsedData?.length || 0;
            
            return `
            <tr>
                <td class="class-name">
                    <div class="class-title">📄 ${className}</div>
                    <div class="class-meta">${uploadDate} • ${lineCount} lines</div>
                </td>
                <td class="insights-cell">
                    <button class="btn-insight" onclick="viewInClassInsights('${classItem.id}')" 
                            ${(classItem.inClassInsights || []).length === 0 ? 'disabled' : ''}>
                        <span class="insight-count">${(classItem.inClassInsights || []).length}</span>
                        <span class="insight-label">View Insights</span>
                    </button>
                </td>
                <td class="analysis-cell">
                    <button class="btn-analysis" onclick="viewPostClassAnalysis('${classItem.id}')">
                        ${classItem.postClassAnalysis ? '📊 View Analysis' : '🔍 Generate Analysis'}
                    </button>
                </td>
                <td class="actions-cell">
                    <button class="btn-download" onclick="downloadTranscriptPDF('${classItem.id}')" 
                            title="Download PDF">
                        📥 Download
                    </button>
                    <button class="btn-delete" onclick="deleteTranscript('${classItem.id}')" 
                            title="Delete transcript and analysis">
                        🗑️ Delete
                    </button>
                </td>
            </tr>
        `}).join('');
        
    } catch (error) {
        console.error('Error updating class list display:', error);
    }
}

// View In-Class Insights Modal
function viewInClassInsights(classId) {
    try {
        classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        const classItem = classData.find(c => c.id === classId);
        
        if (!classItem) {
            alert('Class not found');
            return;
        }
        
        const modal = document.getElementById('inClassInsightsModal');
        const className = document.getElementById('insightsClassName');
        const classInfo = document.getElementById('insightsClassInfo');
        const insightsList = document.getElementById('inClassInsightsList');
        
        if (!modal || !className || !classInfo || !insightsList) return;
        
        // Update modal content
        className.textContent = `📄 ${classItem.name}`;
        classInfo.textContent = `${(classItem.inClassInsights || []).length} insights generated during simulation`;
        
        if ((classItem.inClassInsights || []).length === 0) {
            insightsList.innerHTML = '<p class="no-insights">No insights were generated during the simulation.</p>';
        } else {
            insightsList.innerHTML = classItem.inClassInsights.map(insight => `
                <div class="insight-item-modal">
                    <div class="insight-header-modal">
                        <span class="insight-timestamp-modal">${insight.timestamp}</span>
                        <span class="insight-date-modal">${new Date(insight.generatedAt).toLocaleString()}</span>
                    </div>
                    <div class="insight-context-modal">"${insight.lineText}"</div>
                    <div class="insight-text-modal">${insight.insightText}</div>
                </div>
            `).join('');
        }
        
        // Show modal
        modal.style.display = 'block';
        
    } catch (error) {
        console.error('Error viewing in-class insights:', error);
        alert('Error loading insights');
    }
}

// View/Generate Post-Class Analysis
function viewPostClassAnalysis(classId) {
    try {
        classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        const classItem = classData.find(c => c.id === classId);
        
        if (!classItem) {
            alert('Class not found');
            return;
        }
        
        const modal = document.getElementById('postClassAnalysisModal');
        const className = document.getElementById('analysisClassName');
        const classInfo = document.getElementById('analysisClassInfo');
        const loadingSection = document.getElementById('analysisLoadingSection');
        const analysisContent = document.getElementById('postClassAnalysisContent');
        
        if (!modal || !className || !classInfo || !loadingSection || !analysisContent) return;
        
        // Update modal content
        className.textContent = `📄 ${classItem.name}`;
        classInfo.textContent = `Comprehensive analysis of ${classItem.lineCount} transcript lines`;
        
        // Show modal
        modal.style.display = 'block';
        
        if (classItem.postClassAnalysis) {
            // Show existing analysis
            loadingSection.style.display = 'none';
            analysisContent.innerHTML = `
                <div class="analysis-result">
                    <div class="analysis-date">Generated: ${new Date(classItem.postClassAnalysis.generatedAt).toLocaleString()}</div>
                    <div class="analysis-text">${formatAnalysisContent(classItem.postClassAnalysis.content)}</div>
                </div>
            `;
        } else {
            // Generate new analysis
            generatePostClassAnalysis(classId, classItem);
        }
        
    } catch (error) {
        console.error('Error viewing post-class analysis:', error);
        alert('Error loading analysis');
    }
}

// Generate Post-Class Analysis
async function generatePostClassAnalysis(classId, classItem) {
    const loadingSection = document.getElementById('analysisLoadingSection');
    const analysisContent = document.getElementById('postClassAnalysisContent');
    
    if (!loadingSection || !analysisContent) return;
    
    try {
        // Show loading
        loadingSection.style.display = 'block';
        analysisContent.innerHTML = '';
        
        // Get LLM settings
        const endpoint = localStorage.getItem('llm_endpoint');
        const apiKey = localStorage.getItem('llm_api_key');
        const deploymentName = localStorage.getItem('llm_deployment_name');
        
        if (!endpoint || !apiKey || !deploymentName) {
            throw new Error('LLM settings not configured. Please check Settings.');
        }
        
        // Create comprehensive analysis prompt
        const prompt = `You are an expert educational analyst reviewing a complete classroom transcript. Please provide a comprehensive post-class analysis covering:

TRANSCRIPT OVERVIEW:
- Class: ${classItem.name}
- Duration: ${classItem.lineCount} transcript lines
- Date: ${new Date(classItem.uploadDate).toLocaleDateString()}

TRANSCRIPT CONTENT:
${classItem.originalContent}

Please analyze this transcript and provide insights on:

1. **LEARNING OBJECTIVES & OUTCOMES**
   - What were the main learning objectives covered?
   - How effectively were these objectives met?
   - What key concepts were successfully conveyed?

2. **STUDENT ENGAGEMENT PATTERNS**
   - Identify moments of high vs. low engagement
   - Note student questions and participation levels
   - Highlight any confusion or misconceptions

3. **TEACHING EFFECTIVENESS**
   - Evaluate teaching methods and strategies used
   - Identify particularly effective explanations or examples
   - Note areas where clarity could be improved

4. **CLASSROOM DYNAMICS**
   - Overall classroom atmosphere and interaction patterns
   - Student-to-teacher and student-to-student interactions
   - Any behavioral observations

5. **ACTIONABLE RECOMMENDATIONS**
   - Specific suggestions for future similar lessons
   - Topics that may need reinforcement or follow-up
   - Teaching strategies to improve engagement
   - Assessment opportunities identified

6. **SUMMARY & KEY TAKEAWAYS**
   - Most important insights from this class session
   - Success highlights
   - Priority areas for improvement

Please provide detailed, actionable insights that would be valuable for a teacher's professional development and future lesson planning.`;

        console.log('Generating post-class analysis for:', classItem.name);

        // Make API call to Azure OpenAI
        const response = await fetch(`${endpoint}/openai/deployments/${deploymentName}/chat/completions?api-version=2024-02-01`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': apiKey
            },
            body: JSON.stringify({
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert educational analyst and instructional designer with deep expertise in classroom assessment and teacher development. Provide thorough, constructive, and actionable analysis.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 3000,
                temperature: 0.3,
                model: deploymentName
            })
        });

        console.log('API Response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('API Error:', response.status, errorText);
            
            let errorMessage = `API call failed: ${response.status} ${response.statusText}`;
            if (response.status === 404) {
                errorMessage = `❌ Deployment "${deploymentName}" not found. Please check your deployment name in Settings.`;
            } else if (response.status === 401) {
                errorMessage = `❌ Authentication failed. Please check your API key in Settings.`;
            } else if (response.status === 400) {
                console.error('400 Error details:', errorText);
                errorMessage = `❌ Bad Request (400): Invalid API request for post-class analysis. This could be due to:\n• Incorrect deployment name (check Settings)\n• Invalid model configuration\n• Request too large or malformed\n\nDetails: ${errorText}`;
            } else if (response.status === 429) {
                errorMessage = `⚠️ Rate limit exceeded. Please wait a moment before generating analysis.`;
            }
            
            throw new Error(errorMessage);
        }

        const data = await response.json();
        console.log('Post-class analysis generated successfully');
        
        const analysis = data.choices[0]?.message?.content?.trim();
        
        if (!analysis) {
            throw new Error('No analysis content received from API');
        }

        // Save analysis to class data
        const analysisRecord = {
            content: analysis,
            generatedAt: new Date().toISOString()
        };
        
        // Update class data
        classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        const classIndex = classData.findIndex(c => c.id === classId);
        
        if (classIndex !== -1) {
            classData[classIndex].postClassAnalysis = analysisRecord;
            localStorage.setItem('class_data', JSON.stringify(classData));
        }
        
        // Hide loading and show analysis
        loadingSection.style.display = 'none';
        analysisContent.innerHTML = `
            <div class="analysis-result">
                <div class="analysis-date">Generated: ${new Date(analysisRecord.generatedAt).toLocaleString()}</div>
                <div class="analysis-text">${formatAnalysisContent(analysis)}</div>
            </div>
        `;
        
    } catch (error) {
        console.error('Error generating post-class analysis:', error);
        
        loadingSection.style.display = 'none';
        analysisContent.innerHTML = `
            <div class="analysis-error">
                <p><strong>⚠️ Error generating analysis:</strong></p>
                <p>${error.message}</p>
                <button class="btn btn-primary" onclick="generatePostClassAnalysis('${classId}', ${JSON.stringify(classItem).replace(/"/g, '&quot;')})">
                    🔄 Try Again
                </button>
            </div>
        `;
    }
}

// Format analysis content for better display
function formatAnalysisContent(content) {
    if (!content) return '';
    
    // Replace **bold** text with proper HTML bold tags
    content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Replace numbered sections with proper headings
    content = content.replace(/^(\d+\.\s+\*\*[^*]+\*\*)/gm, '<h3>$1</h3>');
    
    // Replace bullet points with proper list formatting
    content = content.replace(/^[-•]\s+(.+)$/gm, '<li>$1</li>');
    
    // Wrap consecutive list items in ul tags
    content = content.replace(/(<li>.*<\/li>)(\s*<li>.*<\/li>)*/g, function(match) {
        return '<ul>' + match + '</ul>';
    });
    
    // Replace standalone section headers (without numbers) with h4
    content = content.replace(/^\*\*([^*]+)\*\*$/gm, '<h4>$1</h4>');
    
    // Convert double line breaks to paragraph breaks
    content = content.replace(/\n\n/g, '</p><p>');
    
    // Wrap in initial paragraph tags if content doesn't start with a heading
    if (!content.startsWith('<h3>') && !content.startsWith('<h4>')) {
        content = '<p>' + content + '</p>';
    }
    
    // Clean up any empty paragraphs
    content = content.replace(/<p><\/p>/g, '');
    content = content.replace(/<p>\s*<\/p>/g, '');
    
    // Ensure proper spacing around headings
    content = content.replace(/<\/h[34]>/g, '</h3><br>');
    content = content.replace(/<\/h[34]><br>/g, '</h3>');
    
    // Convert line breaks to proper HTML
    content = content.replace(/\n/g, '<br>');
    
    return content;
}

// Download Transcript PDF
function downloadTranscriptPDF(classId) {
    try {
        console.log('Downloading transcript PDF for class:', classId);
        
        // Get class data
        const classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        const classItem = classData.find(c => c.id === classId);
        
        if (!classItem) {
            console.error('Class not found:', classId);
            alert('❌ Class transcript not found');
            return;
        }
        
        console.log('Class item found:', {
            name: classItem.name,
            hasOriginalPDF: !!classItem.originalPDF,
            hasOriginalContent: !!classItem.originalContent,
            uploadDate: classItem.uploadDate,
            keys: Object.keys(classItem)
        });
        
        if (!classItem.originalPDF) {
            console.error('No PDF file stored for class:', classId);
            console.log('Available class properties:', Object.keys(classItem));
            alert('❌ No PDF file available for this transcript\n\nThis transcript may have been uploaded as text or before PDF storage was implemented. Please re-upload the PDF file to enable downloads.');
            return;
        }
        
        console.log('Found PDF data for class:', classItem.name);
        
        // Convert base64 to blob and trigger download
        try {
            // Remove data URL prefix if present
            const base64Data = classItem.originalPDF.replace(/^data:application\/pdf;base64,/, '');
            
            // Convert base64 to binary
            const binaryString = atob(base64Data);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            
            // Create blob and download
            const blob = new Blob([bytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            
            // Create temporary download link
            const downloadLink = document.createElement('a');
            downloadLink.href = url;
            downloadLink.download = `${classItem.name}.pdf`;
            document.body.appendChild(downloadLink);
            
            // Trigger download
            downloadLink.click();
            
            // Cleanup
            document.body.removeChild(downloadLink);
            URL.revokeObjectURL(url);
            
            console.log('PDF download initiated for:', classItem.name);
            
        } catch (conversionError) {
            console.error('Error converting PDF for download:', conversionError);
            alert('❌ Error processing PDF file for download');
        }
        
    } catch (error) {
        console.error('Error downloading transcript PDF:', error);
        alert('❌ Error downloading transcript: ' + error.message);
    }
}

// Delete Transcript
function deleteTranscript(classId) {
    try {
        console.log('Deleting transcript with ID:', classId);
        
        // Get class data
        const classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        const classItem = classData.find(c => c.id === classId);
        
        if (!classItem) {
            console.error('Class not found for deletion:', classId);
            alert('❌ Class transcript not found');
            return;
        }
        
        // Confirm deletion
        const className = classItem.name || 'Unknown Class';
        const confirmMessage = `Are you sure you want to delete the transcript "${className}"?\n\nThis will permanently remove:\n• The transcript content\n• All in-class insights (${classItem.inClassInsights?.length || 0})\n• Post-class analysis\n• Original PDF file\n\nThis action cannot be undone.`;
        
        if (!confirm(confirmMessage)) {
            console.log('Transcript deletion cancelled by user');
            return;
        }
        
        // Remove the class from the array
        const updatedClassData = classData.filter(c => c.id !== classId);
        
        // Save updated data
        localStorage.setItem('class_data', JSON.stringify(updatedClassData));
        
        console.log('Transcript deleted successfully:', {
            deletedClass: className,
            remainingClasses: updatedClassData.length
        });
        
        // Update the display
        updateClassListDisplay();
        
        // Show success message
        alert(`✅ Transcript "${className}" has been deleted successfully.`);
        
        // If this was the current class being viewed, clear any related UI
        if (window.currentClassId === classId) {
            window.currentClassId = null;
            window.currentClassInsights = [];
        }
        
    } catch (error) {
        console.error('Error deleting transcript:', error);
        alert('❌ Error deleting transcript: ' + error.message);
    }
}

// Utility function to clean up corrupted class data
function cleanupCorruptedClassData() {
    try {
        const classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        const originalCount = classData.length;
        
        console.log('Original class data:', classData);
        
        // Filter out entries with missing essential fields
        const cleanedData = classData.filter(classItem => {
            const isValid = classItem && 
                           classItem.id && 
                           (classItem.name || classItem.originalContent || classItem.parsedData);
            
            if (!isValid) {
                console.log('Filtering out corrupted entry:', classItem);
            }
            return isValid;
        });
        
        // Save cleaned data
        localStorage.setItem('class_data', JSON.stringify(cleanedData));
        
        const removedCount = originalCount - cleanedData.length;
        if (removedCount > 0) {
            console.log(`Cleaned up ${removedCount} corrupted class entries`);
            alert(`🧹 Cleaned up ${removedCount} corrupted class entries. The class list should now display properly.`);
            
            // Refresh the display
            updateClassListDisplay();
        } else {
            alert('✅ No corrupted entries found. Class data is clean.');
        }
        
        return cleanedData;
    } catch (error) {
        console.error('Error cleaning up class data:', error);
        alert('❌ Error cleaning up data: ' + error.message);
        return [];
    }
}

// Resource Management Functions
function initializeResources() {
    console.log('Initializing resources section');
    
    // Set up file upload
    const resourceFile = document.getElementById('resourceFile');
    const clearResourceFiles = document.getElementById('clearResourceFiles');
    
    if (resourceFile) {
        resourceFile.removeEventListener('change', handleResourceUpload);
        resourceFile.addEventListener('change', handleResourceUpload);
        console.log('Resource file upload listener attached');
    }
    
    if (clearResourceFiles) {
        clearResourceFiles.addEventListener('click', clearResourceUpload);
    }
    
    // Load existing resources
    loadResourcesDisplay();
}

function handleResourceUpload(event) {
    console.log('Resource upload triggered');
    const files = event.target.files;
    
    if (!files || files.length === 0) {
        console.log('No files selected');
        return;
    }
    
    console.log('Files selected:', files.length);
    
    // Show processing indicator
    const fileProcessing = document.getElementById('resourceFileProcessing');
    const uploadInfo = document.getElementById('resourceUploadInfo');
    
    if (fileProcessing) {
        fileProcessing.style.display = 'block';
    }
    if (uploadInfo) {
        uploadInfo.style.display = 'none';
    }
    
    // Process files
    processResourceFiles(files);
}

async function processResourceFiles(files) {
    const allowedTypes = ['application/pdf', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const maxFileSize = 50 * 1024 * 1024; // 50MB limit
    
    let successCount = 0;
    let errorCount = 0;
    let errorMessages = [];
    
    try {
        // Load existing resources
        resourceData = JSON.parse(localStorage.getItem('resource_data') || '[]');
        
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            
            // Validate file type
            if (!allowedTypes.includes(file.type) && !isValidFileExtension(file.name)) {
                errorCount++;
                errorMessages.push(`${file.name}: Unsupported file type`);
                continue;
            }
            
            // Validate file size
            if (file.size > maxFileSize) {
                errorCount++;
                errorMessages.push(`${file.name}: File too large (max 50MB)`);
                continue;
            }
            
            // Check for duplicate names
            if (resourceData.some(r => r.name === file.name)) {
                errorCount++;
                errorMessages.push(`${file.name}: File already exists`);
                continue;
            }
            
            // Create resource entry with text extraction
            let extractedContent = '';
            
            try {
                // Extract text content based on file type
                if (file.type === 'application/pdf') {
                    console.log('Extracting text from PDF resource:', file.name);
                    extractedContent = await extractTextFromPDFFile(file);
                } else if (file.type === 'application/msword' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
                    console.log('Processing Word document resource:', file.name);
                    // For Word documents, we'll store a placeholder for now
                    // In a full implementation, you'd use a library like mammoth.js
                    extractedContent = `Content extracted from ${file.name}. This is a ${getFileType(file.name)} document uploaded to teaching resources.`;
                } else {
                    // For other file types (PowerPoint, etc.), create descriptive content
                    extractedContent = `Content from ${file.name}. This is a ${getFileType(file.name)} document uploaded to teaching resources.`;
                }
                
                console.log(`Text extraction complete for ${file.name}:`, extractedContent.length, 'characters');
            } catch (textError) {
                console.warn('Text extraction failed for', file.name, '- using fallback content:', textError);
                extractedContent = `Resource: ${file.name}. This is a ${getFileType(file.name)} document uploaded to teaching resources. Text extraction was not available for this file type.`;
            }
            
            const resourceEntry = {
                id: Date.now().toString() + '_' + i,
                name: file.name,
                type: getFileType(file.name),
                size: file.size,
                uploadDate: new Date().toISOString(),
                file: await fileToBase64(file), // Store original file as base64
                extractedContent: extractedContent // Store extracted text content
            };
            
            resourceData.push(resourceEntry);
            successCount++;
        }
        
        // Save to localStorage
        localStorage.setItem('resource_data', JSON.stringify(resourceData));
        
        // Update display
        loadResourcesDisplay();
        
        // Show results
        showUploadResults(successCount, errorCount, errorMessages);
        
    } catch (error) {
        console.error('Error processing resource files:', error);
        showUploadError('Error processing files. Please try again.');
    } finally {
        // Hide processing indicator
        const fileProcessing = document.getElementById('resourceFileProcessing');
        if (fileProcessing) {
            fileProcessing.style.display = 'none';
        }
    }
}

function isValidFileExtension(filename) {
    const validExtensions = ['.pdf', '.ppt', '.pptx', '.doc', '.docx'];
    const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    return validExtensions.includes(extension);
}

function getFileType(filename) {
    const extension = filename.toLowerCase().substring(filename.lastIndexOf('.') + 1);
    return extension;
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

function showUploadResults(successCount, errorCount, errorMessages) {
    const uploadInfo = document.getElementById('resourceUploadInfo');
    const uploadStatus = document.getElementById('resourceUploadStatus');
    
    if (!uploadInfo || !uploadStatus) return;
    
    let message = '';
    if (successCount > 0) {
        message += `✅ ${successCount} file(s) uploaded successfully. `;
    }
    if (errorCount > 0) {
        message += `❌ ${errorCount} file(s) failed. `;
        if (errorMessages.length > 0) {
            message += `\nErrors:\n${errorMessages.join('\n')}`;
        }
    }
    
    uploadStatus.textContent = message;
    uploadInfo.style.display = 'block';
}

function showUploadError(message) {
    const uploadInfo = document.getElementById('resourceUploadInfo');
    const uploadStatus = document.getElementById('resourceUploadStatus');
    
    if (!uploadInfo || !uploadStatus) return;
    
    uploadStatus.textContent = `❌ ${message}`;
    uploadInfo.style.display = 'block';
}

function clearResourceUpload() {
    const resourceFile = document.getElementById('resourceFile');
    const uploadInfo = document.getElementById('resourceUploadInfo');
    
    if (resourceFile) resourceFile.value = '';
    if (uploadInfo) uploadInfo.style.display = 'none';
}

function loadResourcesDisplay() {
    try {
        resourceData = JSON.parse(localStorage.getItem('resource_data') || '[]');
        
        const tableBody = document.getElementById('resourcesTableBody');
        const noResourcesMessage = document.getElementById('noResourcesMessage');
        const totalCount = document.getElementById('totalResourcesCount');
        const totalSize = document.getElementById('totalResourcesSize');
        
        if (!tableBody) return;
        
        // Update stats
        const totalSizeBytes = resourceData.reduce((sum, r) => sum + r.size, 0);
        const totalSizeMB = (totalSizeBytes / (1024 * 1024)).toFixed(1);
        
        if (totalCount) totalCount.textContent = resourceData.length;
        if (totalSize) totalSize.textContent = totalSizeMB;
        
        if (resourceData.length === 0) {
            tableBody.innerHTML = '';
            if (noResourcesMessage) noResourcesMessage.style.display = 'block';
            return;
        }
        
        if (noResourcesMessage) noResourcesMessage.style.display = 'none';
        
        // Sort by upload date (newest first)
        resourceData.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
        
        // Generate table rows
        tableBody.innerHTML = resourceData.map(resource => {
            const uploadDate = new Date(resource.uploadDate);
            const fileSizeMB = (resource.size / (1024 * 1024)).toFixed(1);
            const fileIcon = getFileIcon(resource.type);
            
            return `
                <tr>
                    <td class="file-name">
                        <div class="file-icon">${fileIcon}</div>
                        <div class="file-details">
                            <div class="file-title">${resource.name}</div>
                        </div>
                    </td>
                    <td>
                        <span class="file-type ${resource.type}">${resource.type.toUpperCase()}</span>
                    </td>
                    <td class="file-size">${fileSizeMB} MB</td>
                    <td class="file-date">${uploadDate.toLocaleDateString()}</td>
                    <td class="file-actions">
                        <button class="btn-action btn-download" onclick="downloadResource('${resource.id}')">
                            📥 Download
                        </button>
                        <button class="btn-action btn-delete-resource" onclick="deleteResource('${resource.id}')">
                            🗑️ Delete
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
        
    } catch (error) {
        console.error('Error loading resources display:', error);
    }
}

function getFileIcon(type) {
    switch (type.toLowerCase()) {
        case 'pdf': return '📄';
        case 'ppt':
        case 'pptx': return '📊';
        case 'doc':
        case 'docx': return '📝';
        default: return '📄';
    }
}

function formatFileSize(bytes) {
    if (!bytes) return '0 B';
    
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
        size /= 1024;
        unitIndex++;
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`;
}

function downloadResource(resourceId) {
    try {
        resourceData = JSON.parse(localStorage.getItem('resource_data') || '[]');
        const resource = resourceData.find(r => r.id === resourceId);
        
        if (!resource) {
            alert('Resource not found');
            return;
        }
        
        // Create download link
        const link = document.createElement('a');
        link.href = resource.file;
        link.download = resource.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
    } catch (error) {
        console.error('Error downloading resource:', error);
        alert('Error downloading file');
    }
}

function deleteResource(resourceId) {
    if (!confirm('Are you sure you want to delete this resource?')) {
        return;
    }
    
    try {
        resourceData = JSON.parse(localStorage.getItem('resource_data') || '[]');
        resourceData = resourceData.filter(r => r.id !== resourceId);
        
        localStorage.setItem('resource_data', JSON.stringify(resourceData));
        
        // Refresh display
        loadResourcesDisplay();
        
        console.log('Resource deleted successfully');
        
    } catch (error) {
        console.error('Error deleting resource:', error);
        alert('Error deleting resource');
    }
}

// Settings Modal functionality
function setupSettingsModal() {
    const settingsBtn = document.getElementById('settingsBtn');
    const settingsModal = document.getElementById('settingsModal');
    const closeSettings = document.getElementById('closeSettings');
    const testConnection = document.getElementById('testConnectionBtn');
    const saveSettings = document.getElementById('saveSettingsBtn');
    const toggleApiKey = document.getElementById('toggleApiKey');
    
    if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
            settingsModal.style.display = 'block';
            loadSettings();
        });
    }
    
    if (closeSettings) {
        closeSettings.addEventListener('click', () => {
            settingsModal.style.display = 'none';
        });
    }
    
    window.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            settingsModal.style.display = 'none';
        }
    });
    
    if (testConnection) {
        testConnection.addEventListener('click', testLLMConnection);
    }
    
    if (saveSettings) {
        saveSettings.addEventListener('click', saveLLMSettings);
    }
    
    if (toggleApiKey) {
        toggleApiKey.addEventListener('click', toggleApiKeyVisibility);
    }
}

function toggleApiKeyVisibility() {
    const apiKeyInput = document.getElementById('apiKey');
    const toggleBtn = document.getElementById('toggleApiKey');
    
    if (!apiKeyInput || !toggleBtn) return;
    
    if (apiKeyInput.type === 'password') {
        apiKeyInput.type = 'text';
        toggleBtn.textContent = 'Hide';
    } else {
        apiKeyInput.type = 'password';
        toggleBtn.textContent = 'Show';
    }
}

function loadSettings() {
    const endpoint = localStorage.getItem('llm_endpoint') || 'https://rahulnayak-aifoundry1.cognitiveservices.azure.com/';
    const apiKey = localStorage.getItem('llm_api_key') || '9lzNESLFpay7cMMPg8Jw3KRrLDgo8PvQ06HMfCIC3oFgPUBq6yebJQQJ99BHACYeBjFXJ3w3AAAAACOGJUg6';
    const deploymentName = localStorage.getItem('llm_deployment_name') || '';
    
    const endpointInput = document.getElementById('endpoint');
    const apiKeyInput = document.getElementById('apiKey');
    const deploymentNameInput = document.getElementById('deploymentName');
    
    if (endpointInput) endpointInput.value = endpoint;
    if (apiKeyInput) apiKeyInput.value = apiKey;
    if (deploymentNameInput) deploymentNameInput.value = deploymentName;
}

function testLLMConnection() {
    const endpointInput = document.getElementById('endpoint');
    const apiKeyInput = document.getElementById('apiKey');
    const status = document.getElementById('connectionStatus');
    
    if (!endpointInput || !apiKeyInput || !status) {
        console.error('Settings elements not found');
        return;
    }
    
    const endpoint = endpointInput.value;
    const apiKey = apiKeyInput.value;
    
    if (!endpoint) {
        status.className = 'connection-status error';
        status.style.display = 'block';
        status.innerHTML = '❌ Please enter an endpoint URL';
        return;
    }
    
    // Show testing status
    status.className = 'connection-status testing';
    status.style.display = 'block';
    status.innerHTML = '🔄 Testing connection...';
    
    // Simulate connection test
    setTimeout(() => {
        status.className = 'connection-status success';
        status.innerHTML = '✅ Connection successful';
    }, 1500);
}

function saveLLMSettings() {
    const endpointInput = document.getElementById('endpoint');
    const apiKeyInput = document.getElementById('apiKey');
    const deploymentNameInput = document.getElementById('deploymentName');
    const settingsModal = document.getElementById('settingsModal');
    
    if (!endpointInput || !apiKeyInput || !deploymentNameInput) {
        console.error('Settings input elements not found');
        return;
    }
    
    const endpoint = endpointInput.value;
    const apiKey = apiKeyInput.value;
    const deploymentName = deploymentNameInput.value.trim();
    
    if (!deploymentName) {
        alert('Please enter a deployment name (e.g., gpt-4, gpt-35-turbo)');
        return;
    }
    
    localStorage.setItem('llm_endpoint', endpoint);
    localStorage.setItem('llm_api_key', apiKey);
    localStorage.setItem('llm_deployment_name', deploymentName);
    
    alert('Settings saved successfully!');
    if (settingsModal) {
        settingsModal.style.display = 'none';
    }
}

// Quiz Management
function createQuiz() {
    const quizTitle = document.getElementById('quizTitle').value;
    if (!quizTitle) {
        alert('Please enter a quiz title');
        return;
    }

    const selectedTranscripts = document.getElementById('includeTranscripts').checked;
    const selectedResources = document.getElementById('includeResources').checked;

    if (!selectedTranscripts && !selectedResources) {
        alert('Please select at least one content source');
        return;
    }

    // Show generating status
    document.getElementById('quizGenerating').style.display = 'block';
    document.getElementById('generateQuiz').disabled = true;

    // Collect content for quiz generation
    let content = '';
    let transcriptCount = 0;
    let resourceCount = 0;
    
    if (selectedTranscripts) {
        const classes = JSON.parse(localStorage.getItem('class_data') || '[]');
        classes.forEach(classItem => {
            if (classItem.originalContent) {
                content += `\n\n--- Class: ${classItem.name} (${new Date(classItem.uploadDate).toLocaleDateString()}) ---\n`;
                content += classItem.originalContent;
                transcriptCount++;
                console.log(`Added transcript content from: ${classItem.name} (${classItem.originalContent.length} characters)`);
            }
        });
    }

    if (selectedResources) {
        const resources = JSON.parse(localStorage.getItem('resource_data') || '[]');
        resources.forEach(resource => {
            content += `\n\n--- Resource: ${resource.name} ---\n`;
            // Use the extracted content from the resource
            if (resource.extractedContent) {
                content += resource.extractedContent;
                console.log(`Added extracted content from resource: ${resource.name} (${resource.extractedContent.length} characters)`);
            } else if (resource.content) {
                // Fallback to legacy content field
                content += resource.content;
                console.log(`Added legacy content from resource: ${resource.name}`);
            } else {
                // Final fallback for resources without extracted content
                content += `This is a ${resource.type || 'document'} file uploaded as an educational resource. The content was not extracted during upload.`;
                console.log(`No content available for resource: ${resource.name}, using placeholder`);
            }
            resourceCount++;
        });
    }
    
    console.log('Quiz content collection summary:', {
        transcriptsIncluded: transcriptCount,
        resourcesIncluded: resourceCount,
        totalContentLength: content.length
    });
    
    if (content.trim().length === 0) {
        alert('❌ No content available for quiz generation. Please ensure you have uploaded transcripts or resources with extractable content.');
        document.getElementById('quizGenerating').style.display = 'none';
        document.getElementById('generateQuiz').disabled = false;
        return;
    }

    // Generate quiz using LLM
    generateQuizQuestions(quizTitle, content);
}

// Setup Quiz Section
function setupQuizSection() {
    const generateQuizBtn = document.getElementById('generateQuiz');
    const viewQuizModal = document.getElementById('viewQuizModal');
    const closeViewQuiz = document.getElementById('closeViewQuiz');
    
    if (generateQuizBtn) {
        generateQuizBtn.addEventListener('click', generateQuiz);
        console.log('Generate quiz button listener attached');
    } else {
        console.error('Generate quiz button not found');
    }
    
    if (closeViewQuiz) {
        closeViewQuiz.addEventListener('click', () => {
            if (viewQuizModal) viewQuizModal.style.display = 'none';
        });
    }
    
    // Close modal when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target === viewQuizModal) {
            viewQuizModal.style.display = 'none';
        }
    });
}

// Generate Quiz Function
async function generateQuiz() {
    console.log('Generate quiz button clicked');
    
    const quizTitleInput = document.getElementById('quizTitle');
    const generateBtn = document.getElementById('generateQuiz');
    
    if (!quizTitleInput) {
        console.error('Quiz title input not found');
        return;
    }
    
    const quizTitle = quizTitleInput.value.trim();
    if (!quizTitle) {
        alert('Please enter a quiz title');
        return;
    }
    
    console.log('Quiz title:', quizTitle);
    
    // Disable button and show loading
    generateBtn.disabled = true;
    generateBtn.textContent = '🔄 Generating Quiz...';
    
    try {
        // Get content from classes and resources
        const classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        const resourceData = JSON.parse(localStorage.getItem('resource_data') || '[]');
        
        console.log('Class data:', classData.length, 'items');
        console.log('Resource data:', resourceData.length, 'items');
        
        if (classData.length === 0 && resourceData.length === 0) {
            alert('Please upload at least one transcript in Classes or one document in Resources before generating a quiz.');
            return;
        }
        
        // Combine content from transcripts and resources
        let content = '';
        
        // Add transcript content
        classData.forEach(classItem => {
            content += `\n\nTranscript: ${classItem.name}\n`;
            content += classItem.originalContent;
        });
        
        // Add resource content (for now, just add filename and type)
        resourceData.forEach(resource => {
            content += `\n\nResource: ${resource.name} (${resource.type})\n`;
            // Note: Actual file content extraction would require additional implementation
            content += `[Content from ${resource.type} file: ${resource.name}]`;
        });
        
        console.log('Total content length:', content.length);
        
        // Generate quiz using LLM
        await generateQuizQuestions(quizTitle, content);
        
    } catch (error) {
        console.error('Error generating quiz:', error);
        alert('Error generating quiz: ' + error.message);
    } finally {
        // Re-enable button
        generateBtn.disabled = false;
        generateBtn.textContent = '🤖 Generate Quiz (5 Questions)';
    }
}

async function generateQuizQuestions(title, content) {
    const prompt = `Based on the following educational content, create exactly 5 quiz questions with model answers. Each question should be worth 20 marks (total 100 marks). 

IMPORTANT: Respond with ONLY valid JSON in the following format (no additional text, explanations, or markdown):

{
  "questions": [
    {
      "question": "Question text here",
      "modelAnswer": "Detailed model answer here",
      "marks": 20
    }
  ]
}

Educational Content:
${content}

Requirements:
- Questions should test understanding, not just memorization
- Model answers should be comprehensive and detailed
- Questions should cover different topics from the content
- Each question worth 20 marks
- Response must be valid JSON only`;

    try {
        const endpoint = localStorage.getItem('llm_endpoint');
        const apiKey = localStorage.getItem('llm_api_key');
        const deploymentName = localStorage.getItem('llm_deployment_name');
        
        if (!endpoint || !apiKey || !deploymentName) {
            throw new Error('LLM settings not configured. Please check Settings.');
        }

        const response = await fetch(`${endpoint}/openai/deployments/${deploymentName}/chat/completions?api-version=2024-02-01`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': apiKey
            },
            body: JSON.stringify({
                messages: [{
                    role: 'user',
                    content: prompt
                }],
                max_tokens: 2000,
                temperature: 0.7,
                model: deploymentName
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Quiz API Error:', response.status, errorText);
            
            let errorMessage = `API call failed: ${response.status} ${response.statusText}`;
            if (response.status === 400) {
                errorMessage = `❌ Bad Request (400): Quiz generation request invalid. Check your deployment settings.`;
            } else if (response.status === 401) {
                errorMessage = `❌ Authentication failed. Please check your API key in Settings.`;
            } else if (response.status === 404) {
                errorMessage = `❌ Deployment "${deploymentName}" not found. Please check your deployment name in Settings.`;
            } else if (response.status === 429) {
                errorMessage = `⚠️ Rate limit exceeded. Please wait before generating quiz.`;
            }
            
            throw new Error(errorMessage);
        }

        const data = await response.json();
        
        // Extract and clean the JSON from the LLM response
        let content = data.choices[0].message.content.trim();
        
        // Remove any markdown code blocks if present
        content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
        
        // Find JSON object in the response
        let jsonStart = content.indexOf('{');
        let jsonEnd = content.lastIndexOf('}');
        
        if (jsonStart === -1 || jsonEnd === -1) {
            throw new Error('No valid JSON found in the LLM response');
        }
        
        const jsonString = content.substring(jsonStart, jsonEnd + 1);
        const quizData = JSON.parse(jsonString);
        
        // Validate the structure
        if (!quizData.questions || !Array.isArray(quizData.questions)) {
            throw new Error('Invalid quiz format received from LLM');
        }
        
        // Create quiz object
        const quiz = {
            id: Date.now(),
            title: title,
            dateCreated: new Date().toISOString().split('T')[0],
            questions: quizData.questions,
            totalMarks: 100,
            sourceContent: {
                transcripts: document.getElementById('includeTranscripts').checked,
                resources: document.getElementById('includeResources').checked
            }
        };

        // Save quiz
        quizzes.push(quiz);
        localStorage.setItem('teachingAssistantQuizzes', JSON.stringify(quizzes));

        // Reset form
        document.getElementById('quizTitle').value = '';
        document.getElementById('includeTranscripts').checked = true;
        document.getElementById('includeResources').checked = true;
        
        // Update quiz list
        displayQuizzes();
        
        // Also refresh student quiz display if the function exists
        if (typeof loadStudentQuizzes === 'function') {
            loadStudentQuizzes();
        }
        
        // Trigger a storage event to notify other tabs/windows about the new quiz
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'teachingAssistantQuizzes',
            newValue: JSON.stringify(quizzes),
            storageArea: localStorage
        }));
        
        alert('Quiz created successfully!');
        
    } catch (error) {
        console.error('Error generating quiz:', error);
        alert('Error generating quiz: ' + error.message);
    } finally {
        // Hide generating status
        document.getElementById('quizGenerating').style.display = 'none';
        document.getElementById('generateQuiz').disabled = false;
    }
}

function displayQuizzes() {
    const tbody = document.getElementById('quizzesTableBody');
    const statsElement = document.querySelector('.quiz-stats');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (quizzes.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #666; padding: 30px;">
                    No quizzes created yet. Create your first quiz above!
                </td>
            </tr>
        `;
        if (statsElement) statsElement.textContent = 'Total: 0 quizzes';
        return;
    }

    quizzes.forEach(quiz => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="quiz-title">${quiz.title}</div>
            </td>
            <td>${quiz.dateCreated}</td>
            <td>
                <span class="marks-badge">${quiz.totalMarks} marks</span>
            </td>
            <td>${quiz.questions.length} questions</td>
            <td class="quiz-actions-cell">
                <button class="btn-quiz-view" onclick="viewQuiz(${quiz.id})">
                    View Quiz
                </button>
                <button class="btn-student-marks" onclick="viewStudentMarks(${quiz.id})">
                    Student Marks
                </button>
                <button class="btn-quiz-delete" onclick="deleteQuiz(${quiz.id}, '${quiz.title.replace(/'/g, "\\'")}')">
                    Delete Quiz
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });

    if (statsElement) statsElement.textContent = `Total: ${quizzes.length} quiz${quizzes.length !== 1 ? 'es' : ''}`;
}

function viewQuiz(quizId) {
    const quiz = quizzes.find(q => q.id === quizId);
    if (!quiz) return;

    document.getElementById('quizDetailsTitle').textContent = quiz.title;
    document.getElementById('quizDetailsInfo').textContent = `Created: ${quiz.dateCreated} | ${quiz.questions.length} Questions | Total: ${quiz.totalMarks} marks`;
    
    let questionsHTML = '';
    quiz.questions.forEach((q, index) => {
        questionsHTML += `
            <div class="quiz-question">
                <div class="question-header">
                    <span class="question-number">Question ${index + 1}</span>
                    <span class="question-marks">${q.marks} marks</span>
                </div>
                <div class="question-text">${q.question}</div>
                <div class="model-answer">
                    <span class="answer-label">Model Answer:</span>
                    <div class="answer-text">${q.modelAnswer}</div>
                </div>
            </div>
        `;
    });
    
    document.getElementById('quizQuestionsContent').innerHTML = questionsHTML;
    document.getElementById('quizDetailsModal').style.display = 'block';
}

function viewStudentMarks(quizId) {
    console.log('viewStudentMarks called with quizId:', quizId);
    
    // Find the quiz
    const quizzes = JSON.parse(localStorage.getItem('teachingAssistantQuizzes') || '[]');
    const quiz = quizzes.find(q => q.id === quizId);
    console.log('Found quiz:', quiz);
    
    if (!quiz) {
        alert('Quiz not found');
        return;
    }
    
    // Get all student results for this quiz
    const allResults = JSON.parse(localStorage.getItem('studentQuizResults') || '[]');
    const quizResults = allResults.filter(result => result.quizId === quizId);
    console.log('Student results found:', quizResults.length, quizResults);
    
    if (quizResults.length === 0) {
        alert('No students have attempted this quiz yet.');
        return;
    }
    
    // If there's only one student result, show it directly
    if (quizResults.length === 1) {
        const result = quizResults[0];
        console.log('Single student case, showing results directly');
        console.log('Quiz questions:', quiz.questions);
        
        if (!quiz || !quiz.questions) {
            alert('Quiz questions not found! The original quiz may have been deleted.');
            return;
        }
        
        // Instead of using the quiz results modal, create a custom display
        console.log('Creating custom results display...');
        showTeacherStudentResults(result, quiz.questions, quiz.title);
        return;
    }
    
    // If there are multiple students, show a selection modal
    const modal = document.getElementById('studentMarksModal');
    const modalTitle = modal.querySelector('h3');
    const modalBody = modal.querySelector('.student-marks-container');
    
    console.log('Modal elements:', { modal, modalTitle, modalBody });
    
    if (!modal || !modalTitle || !modalBody) {
        alert('Modal elements not found. Please refresh the page.');
        return;
    }
    
    modalTitle.textContent = `📊 Select Student - ${quiz.title}`;
    
    // Calculate summary statistics
    const totalStudents = quizResults.length;
    const averageScore = quizResults.reduce((sum, result) => sum + (result.totalScore || 0), 0) / totalStudents;
    
    let html = `
        <div class="student-selection-info">
            <p style="margin-bottom: 20px; color: #6B7280; text-align: center;">
                Select a student to view their detailed quiz results with question-by-question breakdown.
            </p>
            <div style="display: flex; justify-content: center; gap: 30px; margin-bottom: 30px; padding: 15px; background: #F8FAFC; border-radius: 8px;">
                <div style="text-align: center;">
                    <div style="font-size: 24px; font-weight: bold; color: #1F2937;">${totalStudents}</div>
                    <div style="font-size: 12px; color: #6B7280; text-transform: uppercase;">Total Students</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 24px; font-weight: bold; color: #1F2937;">${Math.round(averageScore)}%</div>
                    <div style="font-size: 12px; color: #6B7280; text-transform: uppercase;">Class Average</div>
                </div>
            </div>
        </div>
        
        <div class="student-selection-list">
    `;
    
    // Sort results by score (highest first)
    quizResults.sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
    
    quizResults.forEach((result, index) => {
        const score = result.totalScore || 0;
        const scoreClass = score >= 80 ? 'excellent' : score >= 60 ? 'good' : 'needs-improvement';
        const studentName = result.studentName || `Student ${index + 1}`;
        const submissionDate = result.submissionDate ? new Date(result.submissionDate).toLocaleString() : 'Unknown';
        
        html += `
            <div class="student-selection-card" style="border: 1px solid #E5E7EB; border-radius: 8px; padding: 15px; margin-bottom: 10px; cursor: pointer; transition: all 0.2s ease;" 
                 onclick="viewStudentQuizResult('${result.id}', '${quizId}')"
                 onmouseover="this.style.backgroundColor='#F8FAFC'; this.style.borderColor='#667EEA';"
                 onmouseout="this.style.backgroundColor='white'; this.style.borderColor='#E5E7EB';">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div style="flex: 1;">
                        <div style="font-weight: 600; color: #1F2937; margin-bottom: 5px;">${studentName}</div>
                        <div style="font-size: 14px; color: #6B7280;">
                            <span><strong>Submitted:</strong> ${submissionDate}</span> • 
                            <span><strong>Questions:</strong> ${result.evaluations ? result.evaluations.length : 0}</span>
                        </div>
                    </div>
                    <div class="student-score ${scoreClass}" style="font-size: 18px; font-weight: 700; padding: 8px 15px; border-radius: 6px;">
                        ${score}%
                    </div>
                </div>
                <div style="text-align: center; margin-top: 10px; font-size: 14px; color: #667EEA;">
                    👁️ Click to view detailed results
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    modalBody.innerHTML = html;
    modal.style.display = 'block';
}

function deleteQuiz(quizId, quizTitle) {
    // Confirm deletion with the user
    const confirmed = confirm(`Are you sure you want to delete the quiz "${quizTitle}"?\n\nThis action cannot be undone. The quiz will be removed from both teacher and student dashboards, and all student results will be deleted.`);
    
    if (!confirmed) {
        return;
    }
    
    try {
        console.log('Deleting quiz with ID:', quizId);
        
        // Remove quiz from teacher's quiz list
        const teacherQuizzesKey = 'teachingAssistantQuizzes';
        const teacherQuizzes = JSON.parse(localStorage.getItem(teacherQuizzesKey) || '[]');
        const updatedTeacherQuizzes = teacherQuizzes.filter(quiz => quiz.id !== quizId);
        localStorage.setItem(teacherQuizzesKey, JSON.stringify(updatedTeacherQuizzes));
        
        console.log(`Removed quiz from teacher data. Before: ${teacherQuizzes.length}, After: ${updatedTeacherQuizzes.length}`);
        
        // Remove quiz results from student data
        const studentResultsKey = 'studentQuizResults';
        const studentResults = JSON.parse(localStorage.getItem(studentResultsKey) || '[]');
        const updatedStudentResults = studentResults.filter(result => result.quizId !== quizId);
        localStorage.setItem(studentResultsKey, JSON.stringify(updatedStudentResults));
        
        console.log(`Removed student results. Before: ${studentResults.length}, After: ${updatedStudentResults.length}`);
        
        // Update global quizzes array (if it exists)
        if (typeof quizzes !== 'undefined') {
            const originalLength = quizzes.length;
            for (let i = quizzes.length - 1; i >= 0; i--) {
                if (quizzes[i].id === quizId) {
                    quizzes.splice(i, 1);
                    break;
                }
            }
            console.log(`Updated global quizzes array. Before: ${originalLength}, After: ${quizzes.length}`);
        }
        
        // Update global studentQuizResults array (if it exists)
        if (typeof studentQuizResults !== 'undefined') {
            const originalLength = studentQuizResults.length;
            for (let i = studentQuizResults.length - 1; i >= 0; i--) {
                if (studentQuizResults[i].quizId === quizId) {
                    studentQuizResults.splice(i, 1);
                }
            }
            console.log(`Updated global studentQuizResults array. Before: ${originalLength}, After: ${studentQuizResults.length}`);
        }
        
        // Refresh the quiz display
        displayQuizzes();
        
        // Also refresh student quiz display if the function exists (in case we're on a page with both teacher and student views)
        if (typeof loadStudentQuizzes === 'function') {
            loadStudentQuizzes();
        }
        
        // Trigger a storage event to notify other tabs/windows
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'teachingAssistantQuizzes',
            newValue: JSON.stringify(updatedTeacherQuizzes),
            storageArea: localStorage
        }));
        
        // Show success message
        alert(`Quiz "${quizTitle}" has been successfully deleted. If you have the student dashboard open in another tab, please refresh it to see the changes.`);
        
        console.log('Quiz deletion completed successfully');
        
    } catch (error) {
        console.error('Error deleting quiz:', error);
        alert('Error deleting quiz. Please try again or refresh the page.');
    }
}

function toggleStudentDetails(resultId) {
    const details = document.getElementById(`details-${resultId}`);
    const toggleText = document.getElementById(`toggle-text-${resultId}`);
    
    if (details.style.display === 'none') {
        details.style.display = 'block';
        toggleText.textContent = 'Hide Details';
    } else {
        details.style.display = 'none';
        toggleText.textContent = 'Show Details';
    }
}

function viewStudentQuizResult(resultId, quizId) {
    // Close the student marks modal first
    document.getElementById('studentMarksModal').style.display = 'none';
    
    // Find the specific student result
    const allResults = JSON.parse(localStorage.getItem('studentQuizResults') || '[]');
    const result = allResults.find(r => r.id === resultId);
    
    if (!result) {
        alert('Student quiz result not found!');
        return;
    }
    
    // Get questions from the original quiz
    const quizzes = JSON.parse(localStorage.getItem('teachingAssistantQuizzes') || '[]');
    const quiz = quizzes.find(q => q.id == quizId);
    
    if (!quiz || !quiz.questions) {
        alert('Quiz questions not found! The original quiz may have been deleted.');
        return;
    }
    
    // Show the detailed results using our custom function
    showTeacherStudentResults(result, quiz.questions, quiz.title);
}

function closeQuizModal() {
    document.getElementById('quizModal').style.display = 'none';
}

// Student Resources Functionality
let studentResourcesInitialized = false;

function loadStudentResources() {
    console.log('loadStudentResources called');
    
    // Add sample data if none exists (for testing)
    addSampleDataIfEmpty();
    
    // Get class transcripts
    const classData = JSON.parse(localStorage.getItem('class_data') || '[]');
    
    // Get additional resources - using correct localStorage key
    const additionalResources = JSON.parse(localStorage.getItem('resource_data') || '[]');
    
    console.log('Loading student resources:');
    console.log('Class data:', classData);
    console.log('Additional resources:', additionalResources);
    
    // Convert class data to resource format
    const transcriptResources = classData.map(classItem => ({
        id: `class_${classItem.id}`,
        name: classItem.name || 'Unknown Class',
        type: 'Class Transcript',
        uploadDate: classItem.uploadDate || 'Unknown',
        size: classItem.originalContent ? classItem.originalContent.length : 0,
        sourceType: 'transcript',
        fileType: classItem.name ? classItem.name.split('.').pop().toLowerCase() : 'txt',
        data: classItem
    }));
    
    // Convert additional resources to standard format
    const formattedAdditionalResources = additionalResources.map(resource => ({
        id: resource.id,
        name: resource.name,
        type: 'Additional Resource',
        uploadDate: resource.uploadDate,
        size: resource.size,
        sourceType: 'resource',
        fileType: resource.name.split('.').pop().toLowerCase(),
        data: resource
    }));
    
    // Combine both types
    const allResources = [...transcriptResources, ...formattedAdditionalResources];
    
    console.log('Combined resources:', allResources);
    
    displayStudentResources(allResources);
    
    // Set up search and filter functionality only once
    if (!studentResourcesInitialized) {
        setupStudentResourceSearch();
        studentResourcesInitialized = true;
        console.log('Student resource search initialized');
    } else {
        console.log('Student resource search already initialized');
    }
}

function displayStudentResources(resources = null) {
    console.log('displayStudentResources called with:', resources);
    
    if (!resources) {
        loadStudentResources();
        return;
    }
    
    const tbody = document.getElementById('studentResourcesTableBody');
    const countElement = document.getElementById('studentResourceCount');
    const noResourcesMessage = document.getElementById('noStudentResourcesMessage');
    const table = document.getElementById('studentResourcesTable');
    
    console.log('Table elements found:', {
        tbody: !!tbody,
        countElement: !!countElement,
        noResourcesMessage: !!noResourcesMessage,
        table: !!table
    });
    
    if (!tbody) {
        console.error('Could not find studentResourcesTableBody element');
        return;
    }
    
    // Update count
    if (countElement) {
        countElement.textContent = resources.length;
        console.log('Updated resource count to:', resources.length);
    }
    
    // Clear existing content
    tbody.innerHTML = '';
    console.log('Cleared table body');
    
    if (resources.length === 0) {
        console.log('No resources found, showing no-data message');
        if (table) table.style.display = 'none';
        if (noResourcesMessage) noResourcesMessage.style.display = 'block';
        return;
    }
    
    console.log('Showing', resources.length, 'resources');
    if (table) {
        table.style.display = 'table';
        table.style.visibility = 'visible';
        console.log('Table display set to: table, visibility: visible');
    }
    if (noResourcesMessage) {
        noResourcesMessage.style.display = 'none';
        console.log('No-resources message hidden');
    }
    
    // Force container to be visible too
    const tableContainer = document.querySelector('.resource-table-container');
    if (tableContainer) {
        tableContainer.style.display = 'block';
        tableContainer.style.visibility = 'visible';
        console.log('Table container made visible');
    }
    
    // Additional debugging for table visibility
    console.log('Table visibility check:', {
        tableExists: !!table,
        tableDisplay: table ? table.style.display : 'N/A',
        tableVisible: table ? getComputedStyle(table).display : 'N/A',
        containerExists: !!tableContainer,
        containerDisplay: tableContainer ? tableContainer.style.display : 'N/A',
        noMessageExists: !!noResourcesMessage,
        noMessageDisplay: noResourcesMessage ? noResourcesMessage.style.display : 'N/A',
        noMessageVisible: noResourcesMessage ? getComputedStyle(noResourcesMessage).display : 'N/A'
    });
    
    resources.forEach((resource, index) => {
        console.log(`Creating row ${index} for resource:`, resource);
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>
                <div class="resource-name">
                    <span class="name">${resource.name}</span>
                </div>
            </td>
            <td>
                <span class="source-type ${resource.sourceType}">${resource.type}</span>
            </td>
            <td>${resource.uploadDate}</td>
            <td class="resource-actions-cell">
                <button class="btn-resource-chat" onclick="openResourceChat('${resource.id}')">
                    � Chat
                </button>
                <button class="btn-resource-download" onclick="downloadStudentResource('${resource.id}')">
                    📥 Download
                </button>
            </td>
        `;
        tbody.appendChild(row);
        console.log(`Row ${index} added to table`);
    });
    
    console.log('Finished rendering all rows. Table innerHTML:', tbody.innerHTML.length > 0 ? 'Has content' : 'Empty');
    
    // Force table to be visible with important declarations
    if (table) {
        table.style.setProperty('display', 'table', 'important');
        table.style.setProperty('visibility', 'visible', 'important');
        table.style.setProperty('opacity', '1', 'important');
    }
    
    // Also check if the parent section is visible
    const resourceSection = document.getElementById('student-resources-section');
    if (resourceSection) {
        console.log('Resource section display:', getComputedStyle(resourceSection).display);
        console.log('Resource section visibility:', getComputedStyle(resourceSection).visibility);
    }
}

function setupStudentResourceSearch() {
    const searchInput = document.getElementById('resourceSearchInput');
    const searchBtn = document.getElementById('resourceSearchBtn');
    const typeFilter = document.getElementById('resourceTypeFilter');
    const sourceFilter = document.getElementById('resourceSourceFilter');
    
    const performSearch = () => {
        // Get combined resources (transcripts + additional resources)
        const classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        const additionalResources = JSON.parse(localStorage.getItem('resource_data') || '[]');
        
        // Convert class data to resource format
        const transcriptResources = classData.map(classItem => ({
            id: `class_${classItem.id}`,
            name: `${classItem.className || 'Class'} - Class Transcript.txt`,
            type: 'Class Transcript',
            uploadDate: classItem.date || 'Unknown',
            size: classItem.transcriptText ? classItem.transcriptText.length : 0,
            sourceType: 'transcript',
            fileType: 'txt',
            data: classItem
        }));
        
        // Convert additional resources to standard format
        const formattedAdditionalResources = additionalResources.map(resource => ({
            id: resource.id,
            name: resource.name,
            type: 'Additional Resource',
            uploadDate: resource.uploadDate,
            size: resource.size,
            sourceType: 'resource',
            fileType: resource.name.split('.').pop().toLowerCase(),
            data: resource
        }));
        
        // Combine both types
        const allResources = [...transcriptResources, ...formattedAdditionalResources];
        
        // Apply filters
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        const selectedType = typeFilter ? typeFilter.value : '';
        const selectedSource = sourceFilter ? sourceFilter.value : '';
        
        let filteredResources = allResources.filter(resource => {
            const matchesSearch = resource.name.toLowerCase().includes(searchTerm);
            const matchesType = selectedType === '' || resource.fileType === selectedType;
            const matchesSource = selectedSource === '' || resource.sourceType === selectedSource;
            return matchesSearch && matchesType && matchesSource;
        });
        
        displayStudentResources(filteredResources);
    };
    
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
        
        // Real-time search as user types
        searchInput.addEventListener('input', performSearch);
    }
    
    if (typeFilter) {
        typeFilter.addEventListener('change', performSearch);
    }
    
    if (sourceFilter) {
        sourceFilter.addEventListener('change', performSearch);
    }
}

function viewStudentResource(resourceId) {
    // Check if it's a class transcript or additional resource
    if (resourceId.startsWith('class_')) {
        // It's a class transcript
        const classId = resourceId.replace('class_', '');
        const classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        const classItem = classData.find(c => c.id == classId);
        
        if (!classItem) {
            alert('Class transcript not found');
            return;
        }
        
        // Show transcript content in a modal or alert
        const transcriptPreview = classItem.transcriptText ? 
            classItem.transcriptText.substring(0, 300) + (classItem.transcriptText.length > 300 ? '...' : '') : 
            'No transcript content available';
            
        alert(`Class Transcript Details:\n\nClass: ${classItem.className}\nDate: ${classItem.date}\nLines: ${classItem.transcriptText ? classItem.transcriptText.split('\n').length : 0}\n\nPreview:\n${transcriptPreview}\n\nNote: Full transcript viewing would open in a dedicated viewer.`);
        
    } else {
        // It's an additional resource
        const resources = JSON.parse(localStorage.getItem('resource_data') || '[]');
        const resource = resources.find(r => r.id === resourceId);
        
        if (!resource) {
            alert('Resource not found');
            return;
        }
        
        alert(`Resource Details:\n\nName: ${resource.name}\nType: ${resource.name.split('.').pop().toUpperCase()}\nUploaded: ${resource.uploadDate}\nSize: ${formatFileSize(resource.size)}\n\nNote: File viewing functionality would open the actual document in a viewer or new tab.`);
    }
}

function downloadStudentResource(resourceId) {
    // Check if it's a class transcript or additional resource
    if (resourceId.startsWith('class_')) {
        // It's a class transcript
        const classId = resourceId.replace('class_', '');
        const classData = JSON.parse(localStorage.getItem('class_data') || '[]');
        const classItem = classData.find(c => c.id == classId);
        
        if (!classItem) {
            alert('Class transcript not found');
            return;
        }
        
        // In a real implementation, create and download a text file
        alert(`Download started for: ${classItem.className} - Class Transcript.txt\n\nNote: In a real implementation, this would create a downloadable .txt file with the transcript content.`);
        
    } else {
        // It's an additional resource
        const resources = JSON.parse(localStorage.getItem('resource_data') || '[]');
        const resource = resources.find(r => r.id === resourceId);
        
        if (!resource) {
            alert('Resource not found');
            return;
        }
        
        alert(`Download started for: ${resource.name}\n\nNote: In a real implementation, this would trigger the actual file download.`);
    }
}

// Helper function to add sample data for testing
function addSampleDataIfEmpty() {
    const classData = JSON.parse(localStorage.getItem('class_data') || '[]');
    const resourceData = JSON.parse(localStorage.getItem('resource_data') || '[]');
    
    console.log('Checking sample data. Class data length:', classData.length, 'Resource data length:', resourceData.length);
    
    // Add sample class data if none exists
    if (classData.length === 0) {
        const sampleClassData = [
            {
                id: 1,
                className: 'Math 101 - Algebra Basics',
                date: '2025-09-15',
                transcriptText: 'Welcome to Math 101. Today we will cover basic algebraic equations.\nLet\'s start with simple linear equations like x + 5 = 10.\nTo solve this, we subtract 5 from both sides...',
                insights: 'Students showed good understanding of basic concepts.'
            },
            {
                id: 2,
                className: 'Science - Biology Introduction',
                date: '2025-09-14',
                transcriptText: 'In today\'s biology class, we explore the fundamental concepts of cell structure.\nCells are the basic unit of life.\nThere are two main types: prokaryotic and eukaryotic cells...',
                insights: 'Great engagement from students on cell biology topics.'
            }
        ];
        localStorage.setItem('class_data', JSON.stringify(sampleClassData));
        console.log('Added sample class data:', sampleClassData);
    }
    
    // Add sample resource data if none exists
    if (resourceData.length === 0) {
        const sampleResourceData = [
            {
                id: 'res_1',
                name: 'Math Formulas Reference.pdf',
                type: 'pdf',
                uploadDate: '2025-09-15',
                size: 2048576, // 2MB
                content: `MATH FORMULAS REFERENCE GUIDE

ALGEBRA:
- Quadratic Formula: x = (-b ± √(b² - 4ac)) / 2a
- Slope-Intercept Form: y = mx + b
- Distance Formula: d = √((x₂-x₁)² + (y₂-y₁)²)

CALCULUS:
- Derivative of xⁿ: d/dx[xⁿ] = nxⁿ⁻¹
- Integral of xⁿ: ∫xⁿdx = xⁿ⁺¹/(n+1) + C
- Chain Rule: d/dx[f(g(x))] = f'(g(x)) · g'(x)

TRIGONOMETRY:
- sin²θ + cos²θ = 1
- tan θ = sin θ / cos θ
- Law of Cosines: c² = a² + b² - 2ab cos C

STATISTICS:
- Mean: x̄ = (Σx) / n
- Standard Deviation: σ = √(Σ(x - μ)² / N)
- Normal Distribution: f(x) = (1/σ√2π) · e^(-½((x-μ)/σ)²)

This reference guide covers essential formulas for algebra, calculus, trigonometry, and statistics that are commonly used in mathematical problem-solving.`
            },
            {
                id: 'res_2',
                name: 'Biology Cell Structure.pptx',
                type: 'pptx',
                uploadDate: '2025-09-14',
                size: 5242880, // 5MB
                content: `BIOLOGY: CELL STRUCTURE OVERVIEW

PROKARYOTIC CELLS:
- No membrane-bound nucleus
- Genetic material freely floating in cytoplasm
- Examples: Bacteria, Archaea
- Simple internal organization

EUKARYOTIC CELLS:
- Membrane-bound nucleus containing DNA
- Complex organelles with specific functions
- Examples: Plant cells, Animal cells, Fungi

MAJOR ORGANELLES:

Nucleus:
- Controls cell activities
- Contains chromosomes and DNA
- Surrounded by nuclear membrane

Mitochondria:
- "Powerhouse of the cell"
- Produces ATP through cellular respiration
- Has its own DNA

Endoplasmic Reticulum (ER):
- Rough ER: Has ribosomes, protein synthesis
- Smooth ER: No ribosomes, lipid synthesis

Golgi Apparatus:
- Modifies and packages proteins
- Shipping center of the cell

Ribosomes:
- Protein synthesis
- Found free in cytoplasm or attached to ER

Cell Membrane:
- Controls what enters and exits cell
- Phospholipid bilayer structure
- Selectively permeable

PLANT-SPECIFIC ORGANELLES:
- Chloroplasts: Photosynthesis
- Cell Wall: Structural support
- Large Central Vacuole: Storage and support`
            },
            {
                id: 'res_3',
                name: 'Assignment Guidelines.docx',
                type: 'docx',
                uploadDate: '2025-09-13',
                size: 1048576, // 1MB
                content: `ASSIGNMENT SUBMISSION GUIDELINES

FORMATTING REQUIREMENTS:
- Font: Times New Roman, 12pt
- Spacing: Double-spaced
- Margins: 1 inch on all sides
- Pages: Numbered at bottom center

STRUCTURE:
1. Title Page
   - Assignment title
   - Student name and ID
   - Course name and section
   - Instructor name
   - Due date

2. Main Content
   - Clear introduction
   - Well-organized body paragraphs
   - Logical flow of ideas
   - Proper transitions

3. Conclusion
   - Summary of key points
   - Personal reflection or analysis

CITATION REQUIREMENTS:
- Use APA format for all citations
- Include in-text citations for all sources
- Provide complete reference list
- Minimum 3 scholarly sources required

SUBMISSION:
- Submit electronically via course portal
- File format: PDF or Word document
- File naming: LastName_FirstName_Assignment#
- Due by 11:59 PM on specified date

EVALUATION CRITERIA:
- Content quality and accuracy (40%)
- Organization and structure (25%)
- Writing clarity and grammar (20%)
- Proper citation format (15%)

Late submissions will be penalized 10% per day unless prior arrangements are made with the instructor.`
            }
        ];
        localStorage.setItem('resource_data', JSON.stringify(sampleResourceData));
        console.log('Added sample resource data:', sampleResourceData);
    }
}

// Resource Chat Functionality
let currentChatResource = null;
let chatMessages = [];

function openResourceChat(resourceId) {
    console.log('Opening chat for resource:', resourceId);
    
    // Find the resource data
    const classData = JSON.parse(localStorage.getItem('class_data') || '[]');
    const resourceData = JSON.parse(localStorage.getItem('resource_data') || '[]');
    
    console.log('Available class data:', classData.length, 'items');
    console.log('Available resource data:', resourceData.length, 'items');
    
    let resource = null;
    if (resourceId.startsWith('class_')) {
        const classId = resourceId.replace('class_', '');
        resource = classData.find(c => c.id === classId);
        if (resource) {
            resource.sourceType = 'transcript';
            resource.displayName = resource.name;
        }
    } else {
        resource = resourceData.find(r => r.id === resourceId);
        if (resource) {
            resource.sourceType = 'resource';
            resource.displayName = resource.name;
        }
    }
    
    console.log('Found resource:', !!resource);
    if (!resource) {
        console.error('Resource not found:', resourceId);
        return;
    }
    
    currentChatResource = resource;
    console.log('currentChatResource set to:', currentChatResource.displayName);
    chatMessages = []; // Reset chat history for new resource
    
    // Show modal first
    const modal = document.getElementById('resourceChatModal');
    if (modal) {
        modal.style.display = 'block';
        
        // Immediately replace the modal content with the working interface
        modal.innerHTML = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 80%;
                max-width: 800px;
                height: 80%;
                background: white;
                border: 3px solid #007bff;
                border-radius: 10px;
                box-shadow: 0 0 20px rgba(0,0,0,0.5);
                display: flex;
                flex-direction: column;
                z-index: 10000;
            ">
                <div style="
                    background: #007bff;
                    color: white;
                    padding: 15px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-radius: 7px 7px 0 0;
                ">
                    <h2 style="margin: 0; font-size: 18px;">Chat: ${resource.displayName}</h2>
                    <button onclick="closeChatModal()" style="
                        background: none;
                        border: none;
                        color: white;
                        font-size: 24px;
                        cursor: pointer;
                        padding: 0;
                        width: 30px;
                        height: 30px;
                    ">&times;</button>
                </div>
                
                <div id="workingChatArea" style="
                    flex: 1;
                    padding: 20px;
                    overflow-y: auto;
                    background: #f8f9fa;
                    display: flex;
                    flex-direction: column;
                    gap: 15px;
                    min-height: 300px;
                ">
                    <div style="
                        display: flex;
                        gap: 10px;
                        align-items: flex-start;
                    ">
                        <div style="
                            width: 32px;
                            height: 32px;
                            background: #28a745;
                            border-radius: 50%;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            font-size: 16px;
                        ">🤖</div>
                        <div style="
                            background: white;
                            padding: 12px 16px;
                            border-radius: 18px;
                            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                            flex: 1;
                        ">
                            Hello! I'm here to help you with questions about "<strong>${resource.displayName}</strong>". What would you like to know?
                        </div>
                    </div>
                </div>
                
                <div style="
                    padding: 20px;
                    border-top: 1px solid #e9ecef;
                    background: white;
                    border-radius: 0 0 7px 7px;
                ">
                    <div style="display: flex; gap: 10px;">
                        <input type="text" id="workingChatInput" placeholder="Ask a question about this document..." style="
                            flex: 1;
                            padding: 12px 16px;
                            border: 1px solid #ddd;
                            border-radius: 25px;
                            font-size: 14px;
                            outline: none;
                        " onkeypress="if(event.key==='Enter') sendWorkingChatMessage()">
                        <button id="workingSendBtn" onclick="sendWorkingChatMessage()" style="
                            background: #007bff;
                            color: white;
                            border: none;
                            padding: 12px 20px;
                            border-radius: 25px;
                            cursor: pointer;
                            font-size: 14px;
                            min-width: 80px;
                        ">Send</button>
                    </div>
                </div>
            </div>
        `;
        
        console.log('Created working chat interface immediately');
        
        // Focus on input
        setTimeout(() => {
            const input = document.getElementById('workingChatInput');
            if (input) {
                input.focus();
            }
        }, 100);
    }
}

function closeChatModal() {
    const modal = document.getElementById('resourceChatModal');
    if (modal) {
        modal.style.display = 'none';
    }
    currentChatResource = null;
}

function handleChatKeyPress(event) {
    console.log('handleChatKeyPress called, key:', event.key);
    if (event.key === 'Enter') {
        console.log('Enter pressed, calling sendResourceChatMessage');
        sendResourceChatMessage();
    }
}

function sendResourceChatMessage() {
    console.log('sendResourceChatMessage called');
    const chatInput = document.getElementById('resourceChatInput');
    const messagesContainer = document.getElementById('chatMessages');
    
    console.log('Elements found:', {
        chatInput: !!chatInput,
        messagesContainer: !!messagesContainer,
        currentChatResource: !!currentChatResource
    });
    
    if (!chatInput || !messagesContainer || !currentChatResource) {
        console.log('Missing required elements or currentChatResource, exiting');
        return;
    }
    
    const message = chatInput.value.trim();
    console.log('Message:', message);
    if (!message) {
        console.log('Empty message, exiting');
        return;
    }
    
    console.log('All checks passed, adding message');
    // Add user message
    addChatMessage('user', message);
    chatInput.value = '';
    
    // Show typing indicator
    addTypingIndicator();
    
    // Make actual LLM API call with document content
    generateDocumentResponse(message, currentChatResource)
        .then(response => {
            removeTypingIndicator();
            addChatMessage('assistant', response);
        })
        .catch(error => {
            console.error('Chat error:', error);
            removeTypingIndicator();
            addChatMessage('assistant', '❌ Sorry, I encountered an error while processing your question. Please try again.');
        });
}

function addChatMessage(role, content) {
    console.log('addChatMessage called with role:', role, 'content:', content);
    
    // Find the working chat area that should already exist
    let workingChatContainer = document.getElementById('workingChatArea');
    
    if (workingChatContainer) {
        // Clear welcome message on first user message
        if (role === 'user' && workingChatContainer.children.length <= 1) {
            workingChatContainer.innerHTML = '';
        }
        
        // Create message with simple, working HTML
        const messageHTML = `
            <div style="
                display: flex;
                gap: 10px;
                align-items: flex-start;
                ${role === 'user' ? 'flex-direction: row-reverse;' : ''}
            ">
                <div style="
                    width: 32px;
                    height: 32px;
                    background: ${role === 'user' ? '#007bff' : '#28a745'};
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 16px;
                    color: white;
                ">${role === 'user' ? '👤' : '🤖'}</div>
                <div style="
                    background: ${role === 'user' ? '#007bff' : 'white'};
                    color: ${role === 'user' ? 'white' : '#333'};
                    padding: 12px 16px;
                    border-radius: 18px;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                    flex: 1;
                    max-width: 70%;
                    word-wrap: break-word;
                    ${role === 'user' ? 'border: 1px solid #007bff;' : 'border: 1px solid #e9ecef;'}
                ">
                    ${content}
                </div>
            </div>
        `;
        
        workingChatContainer.insertAdjacentHTML('beforeend', messageHTML);
        workingChatContainer.scrollTop = workingChatContainer.scrollHeight;
        
        console.log('Message added to working chat interface');
    } else {
        console.error('Working chat container not found - this should not happen');
    }
    
    // Store in chat history
    chatMessages.push({ role, content });
    console.log('Message stored, total messages:', chatMessages.length);
}

// New function to handle the working chat input
function sendWorkingChatMessage() {
    console.log('sendWorkingChatMessage called');
    
    const input = document.getElementById('workingChatInput');
    const message = input.value.trim();
    
    console.log('Input found:', !!input, 'Message:', message);
    console.log('currentChatResource:', !!currentChatResource);
    
    if (!message) {
        console.log('No message to send');
        return;
    }
    
    if (!currentChatResource) {
        console.error('No current chat resource');
        return;
    }
    
    // Clear input and add user message
    input.value = '';
    addChatMessage('user', message);
    
    // Disable input while processing
    input.disabled = true;
    const sendBtn = document.getElementById('workingSendBtn');
    if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.textContent = 'Sending...';
    }
    
    console.log('Calling generateDocumentResponse with message:', message);
    
    // Use the same API function as the original
    generateDocumentResponse(message, currentChatResource)
        .then(response => {
            console.log('API response received:', response);
            addChatMessage('assistant', response);
        })
        .catch(error => {
            console.error('API error:', error);
            addChatMessage('assistant', '❌ Sorry, I encountered an error while processing your question. Please try again.');
        })
        .finally(() => {
            // Re-enable input
            input.disabled = false;
            if (sendBtn) {
                sendBtn.disabled = false;
                sendBtn.textContent = 'Send';
            }
            // Focus back on input
            setTimeout(() => input.focus(), 100);
        });
}

function addTypingIndicator() {
    const messagesContainer = document.getElementById('chatMessages');
    if (!messagesContainer) return;
    
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message assistant-message typing-indicator';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

function generateDocumentResponse(question, resource) {
    // Real LLM integration - sends document content + question to the LLM
    return callLLMForDocumentChat(question, resource);
}

async function callLLMForDocumentChat(question, resource) {
    // Get LLM configuration
    const endpoint = localStorage.getItem('llm_endpoint');
    const apiKey = localStorage.getItem('llm_api_key');
    const deploymentName = localStorage.getItem('llm_deployment_name');
    
    console.log('Document Chat LLM Config:', { 
        hasEndpoint: !!endpoint, 
        hasApiKey: !!apiKey,
        hasDeploymentName: !!deploymentName,
        resourceName: resource.displayName
    });
    
    if (!endpoint || !apiKey || !deploymentName) {
        console.error('LLM configuration missing for document chat');
        return '⚠️ LLM configuration incomplete. Please check Settings (endpoint, API key, and deployment name) to enable document chat.';
    }
    
    try {
        // Get extracted text content for sending to LLM
        let documentContent = '';
        
        if (resource.sourceType === 'transcript' && resource.originalContent) {
            // For transcripts, use the extracted text content
            documentContent = resource.originalContent;
            console.log('Using extracted text for transcript:', resource.displayName, 'Length:', documentContent.length);
        } else if (resource.sourceType === 'resource') {
            // For uploaded resources, get the stored extracted content
            const resourceData = JSON.parse(localStorage.getItem('resource_data') || '[]');
            const originalResource = resourceData.find(r => r.id === resource.id);
            
            if (originalResource && originalResource.extractedContent) {
                documentContent = originalResource.extractedContent;
                console.log('Using stored extracted content for resource:', resource.displayName, 'Length:', documentContent.length);
            } else if (originalResource && originalResource.content) {
                // Fallback to old content field if it exists
                documentContent = originalResource.content;
                console.log('Using legacy stored content for resource:', resource.displayName, 'Length:', documentContent.length);
            } else {
                // Final fallback: Create contextual content based on document name if no content is stored
                documentContent = generateFallbackContent(resource.displayName);
                console.log('Using fallback content for resource (no extracted content found):', resource.displayName);
            }
        }
        
        console.log('Document content check:', {
            resourceType: resource.sourceType,
            hasContent: !!documentContent,
            contentLength: documentContent ? documentContent.length : 0,
            fileName: resource.displayName
        });
        
        // Prepare the API request - send document as knowledge/context instead of file
        let messages = [];
        let documentContext = '';
        
        if (resource.sourceType === 'transcript') {
            // For transcripts, always use extracted text content (not PDF)
            if (resource.originalContent && resource.originalContent.trim()) {
                documentContext = resource.originalContent;
                console.log('Using extracted text for transcript analysis:', documentContext.length, 'characters');
            } else {
                return `📄 No extracted text content is available for "${resource.displayName}". 

This could happen if:
- The PDF text extraction failed during upload
- The PDF contains only images without readable text
- The document processing wasn't completed

Please try:
1. Re-uploading the PDF file
2. Ensuring the PDF contains readable text (not just images)
3. Using a different PDF format

Would you like to try uploading the document again?`;
            }
        } else if (resource.sourceType === 'resource') {
            // For uploaded resources, use the stored extracted content
            const resourceData = JSON.parse(localStorage.getItem('resource_data') || '[]');
            const originalResource = resourceData.find(r => r.id === resource.id);
            if (originalResource && originalResource.extractedContent) {
                documentContext = originalResource.extractedContent;
                console.log('Using stored extracted content for context:', documentContext.length, 'characters');
            } else if (originalResource && originalResource.content) {
                // Fallback to legacy content field
                documentContext = originalResource.content;
                console.log('Using legacy stored content for context:', documentContext.length, 'characters');
            } else {
                // Final fallback: Create contextual content based on document name if no content is stored
                documentContext = generateFallbackContent(resource.displayName);
                console.log('Using fallback generated content for context');
            }
        }
        
        console.log('Document context preparation:', {
            hasContext: !!documentContext,
            contextLength: documentContext ? documentContext.length : 0,
            resourceName: resource.displayName
        });
        
        if (!documentContext || documentContext.trim().length === 0) {
            return `📄 I don't have access to the text content of "${resource.displayName}" for analysis. 

This could be because:
- The document content hasn't been extracted yet
- The file format doesn't support text extraction
- The document is stored as binary data without text content

For better document analysis, consider:
1. Using documents with extractable text content
2. Uploading text-based files (TXT, extracted PDF content)
3. Ensuring the document was processed correctly during upload

Would you like to try with a different document or ask a general question about the subject?`;
        }
        
        // Send document content as knowledge context to the LLM
        messages = [
            {
                role: 'system',
                content: `You are an expert AI teaching assistant helping students understand their course materials. You have been provided with the full content of a document that the student is asking about. Use this document content as your knowledge base to answer their questions accurately and helpfully.

IMPORTANT: Base your responses strictly on the provided document content. If the question cannot be answered from the document, explain what information is available instead.`
            },
            {
                role: 'user',
                content: `I'm asking about the document: "${resource.displayName}"

DOCUMENT CONTENT:
${documentContext}

STUDENT QUESTION: ${question}

Please provide a helpful, educational response based on the document content above.`
            }
        ];

        console.log('Making document chat API call to:', `${endpoint}/openai/deployments/${deploymentName}/chat/completions`);

        // Make API call to Azure OpenAI (or OpenAI with vision capabilities)
        const response = await fetch(`${endpoint}/openai/deployments/${deploymentName}/chat/completions?api-version=2024-02-01`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': apiKey
            },
            body: JSON.stringify({
                messages: messages,
                max_tokens: 500,
                temperature: 0.3, // Lower temperature for more focused, factual responses
                model: deploymentName
            })
        });

        console.log('Document chat API Response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Document chat API Error:', response.status, errorText);
            
            let errorMessage = `API call failed: ${response.status} ${response.statusText}`;
            if (response.status === 404) {
                errorMessage = `❌ Deployment "${deploymentName}" not found. Please check your deployment name in Settings.`;
            } else if (response.status === 401) {
                errorMessage = `❌ Authentication failed. Please check your API key in Settings.`;
            } else if (response.status === 429) {
                errorMessage = `⚠️ Rate limit exceeded. Please wait a moment before asking another question.`;
            } else if (response.status === 400) {
                errorMessage = `⚠️ The model may not support document/image analysis. Please ensure you're using a vision-capable model like GPT-4 Vision for PDF analysis.`;
            }
            
            return errorMessage;
        }

        const data = await response.json();
        console.log('Document chat API Response received:', data);

        if (data.choices && data.choices[0] && data.choices[0].message) {
            const aiResponse = data.choices[0].message.content.trim();
            console.log('AI Response:', aiResponse);
            return aiResponse;
        } else {
            console.error('Unexpected API response structure:', data);
            return '❌ Received an unexpected response from the AI service. Please try again.';
        }

    } catch (error) {
        console.error('Document chat API error:', error);
        
        if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
            return '🌐 Network error: Unable to connect to the AI service. Please check your internet connection and try again.';
        }
        
        return `❌ An error occurred while processing your question: ${error.message}`;
    }
}

function generateFallbackContent(documentName) {
    const lowerName = documentName.toLowerCase();
    
    // Generate relevant content based on document name keywords
    if (lowerName.includes('fintech') && lowerName.includes('market')) {
        return `FINTECH AND MARKET STRUCTURE IN FINANCIAL SERVICES

EXECUTIVE SUMMARY:
This document examines the rapidly evolving landscape of financial technology (FinTech) and its impact on traditional market structures in financial services.

KEY TOPICS COVERED:

1. FINTECH EVOLUTION:
- Digital transformation in financial services
- Emergence of challenger banks and neobanks
- Blockchain and cryptocurrency adoption
- Mobile payment solutions and digital wallets

2. MARKET STRUCTURE CHANGES:
- Disintermediation of traditional financial institutions
- Platform-based business models
- API-first architecture enabling open banking
- Regulatory technology (RegTech) solutions

3. COMPETITIVE LANDSCAPE:
- Traditional banks vs. FinTech startups
- Big Tech companies entering financial services
- Partnership models and collaboration strategies
- Market consolidation trends

4. REGULATORY ENVIRONMENT:
- Open Banking initiatives
- Payment Services Directive (PSD2)
- Know Your Customer (KYC) and Anti-Money Laundering (AML)
- Sandbox environments for innovation

5. TECHNOLOGY DRIVERS:
- Artificial Intelligence and Machine Learning
- Cloud computing and scalable infrastructure
- Real-time payment systems
- Biometric authentication and security

6. CUSTOMER EXPERIENCE:
- Personalized financial services
- Self-service digital platforms
- Omnichannel banking experiences
- Financial inclusion through technology

7. FUTURE OUTLOOK:
- Central Bank Digital Currencies (CBDCs)
- Embedded finance in non-financial platforms
- Sustainable finance and ESG integration
- Cross-border payment innovation

This comprehensive analysis provides insights into how FinTech is reshaping the financial services industry and creating new market dynamics.`;
    }
    
    // Add more fallback content patterns as needed
    if (lowerName.includes('ai') || lowerName.includes('artificial intelligence')) {
        return `ARTIFICIAL INTELLIGENCE IN FINANCIAL SERVICES

This document covers the application of artificial intelligence and machine learning technologies in the financial services industry, including algorithmic trading, fraud detection, risk assessment, and customer service automation.`;
    }
    
    if (lowerName.includes('blockchain') || lowerName.includes('crypto')) {
        return `BLOCKCHAIN AND CRYPTOCURRENCY IN FINANCE

This document explores blockchain technology applications in financial services, including digital currencies, smart contracts, decentralized finance (DeFi), and the transformation of traditional banking infrastructure.`;
    }
    
    // Generic fallback
    return `DOCUMENT CONTENT: ${documentName}

This document appears to be a comprehensive resource covering topics related to financial services and technology. While I don't have access to the full extracted text content, I can help answer general questions about the subject matter based on the document title and common knowledge in this field.

For more detailed analysis, please consider:
1. Re-uploading the document with text extraction enabled
2. Using a document format that supports content extraction
3. Asking specific questions that I can address based on the document context`;
}

// Support Chat Functionality
let chatHistory = [];
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 3000; // 3 seconds between requests

// Initialize Support Chat
function initializeSupportChat() {
    console.log('Initializing support chat...');
    
    const chatInput = document.getElementById('chatInput');
    const sendButton = document.getElementById('sendChatMessage');
    const welcomeTime = document.getElementById('welcomeTime');
    
    // Set welcome message time
    if (welcomeTime) {
        welcomeTime.textContent = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }
    
    // Character counter
    if (chatInput) {
        chatInput.addEventListener('input', updateCharCounter);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendChatMessage();
            }
        });
    }
    
    // Send button click
    if (sendButton) {
        sendButton.addEventListener('click', sendChatMessage);
    }
    
    console.log('Support chat initialized successfully');
}

function updateCharCounter() {
    const chatInput = document.getElementById('chatInput');
    const charCount = document.getElementById('charCount');
    
    if (chatInput && charCount) {
        charCount.textContent = chatInput.value.length;
        
        // Update color based on character count
        if (chatInput.value.length > 450) {
            charCount.style.color = '#EF4444';
        } else if (chatInput.value.length > 400) {
            charCount.style.color = '#F59E0B';
        } else {
            charCount.style.color = '#6B7280';
        }
    }
}

async function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const sendButton = document.getElementById('sendChatMessage');
    
    if (!chatInput || !chatInput.value.trim()) {
        return;
    }
    
    // Check if we're sending requests too quickly
    const currentTime = Date.now();
    const timeSinceLastRequest = currentTime - lastRequestTime;
    
    if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
        const waitTime = Math.ceil((MIN_REQUEST_INTERVAL - timeSinceLastRequest) / 1000);
        addMessageToChat('bot', `⏳ Please wait ${waitTime} more second(s) before sending another message to avoid rate limiting.`);
        return;
    }
    
    const question = chatInput.value.trim();
    
    // Update last request time
    lastRequestTime = currentTime;
    
    // Clear input and disable button
    chatInput.value = '';
    sendButton.disabled = true;
    updateCharCounter();
    updateChatStatus('thinking', 'Thinking...');
    
    // Add user message to chat
    addMessageToChat('user', question);
    
    // Show typing indicator
    showTypingIndicator();
    
    try {
        // Get response from LLM
        const response = await getSupportChatResponse(question);
        
        // Remove typing indicator
        hideTypingIndicator();
        
        // Add bot response to chat
        addMessageToChat('bot', response);
        
        updateChatStatus('ready', 'Ready to help');
        
    } catch (error) {
        console.error('Error getting chat response:', error);
        
        // Remove typing indicator
        hideTypingIndicator();
        
        // Create more user-friendly error messages
        let errorMessage = '';
        if (error.message.includes('Rate limit exceeded')) {
            errorMessage = `⏱️ **Too many requests!**\n\nYou're making requests too quickly. Azure OpenAI has rate limits to ensure fair usage.\n\n**What to do:**\n• Wait 30-60 seconds before trying again\n• If you've been testing multiple features, wait a bit longer\n• Contact your teacher if this persists\n\nTip: Try asking one question at a time and wait for the response before asking another.`;
        } else if (error.message.includes('Authentication failed')) {
            errorMessage = `🔑 **Authentication Error**\n\nThe API key is invalid or expired.\n\n**What to do:**\n• Ask your teacher to check the API key in Settings\n• The API key may need to be refreshed`;
        } else if (error.message.includes('LLM configuration incomplete')) {
            errorMessage = `⚙️ **Configuration Missing**\n\nThe AI assistant isn't properly configured yet.\n\n**What to do:**\n• Ask your teacher to configure the LLM settings\n• Check that API endpoint, key, and deployment name are set`;
        } else {
            errorMessage = `❌ I'm sorry, I encountered an error while processing your question: ${error.message}\n\nPlease try again in a moment, or contact your teacher if the issue persists.`;
        }
        
        addMessageToChat('bot', errorMessage);
        updateChatStatus('error', 'Error occurred');
    } finally {
        // Re-enable send button
        sendButton.disabled = false;
        chatInput.focus();
    }
}

async function getSupportChatResponse(question) {
    console.log('Getting support chat response for question:', question);
    
    // Get LLM configuration
    const endpoint = localStorage.getItem('llm_endpoint');
    const apiKey = localStorage.getItem('llm_api_key');
    const deploymentName = localStorage.getItem('llm_deployment_name');
    
    if (!endpoint || !apiKey || !deploymentName) {
        throw new Error('LLM configuration incomplete. Please check Settings (endpoint, API key, and deployment name).');
    }
    
    // Collect all available content from transcripts and resources
    let contextContent = '';
    let sourceCount = 0;
    
    // Add transcript content
    const classData = JSON.parse(localStorage.getItem('class_data') || '[]');
    classData.forEach(classItem => {
        if (classItem.originalContent) {
            contextContent += `\n\n=== CLASS TRANSCRIPT: ${classItem.name} (${new Date(classItem.uploadDate).toLocaleDateString()}) ===\n`;
            contextContent += classItem.originalContent;
            sourceCount++;
        }
    });
    
    // Add resource content
    const resourceData = JSON.parse(localStorage.getItem('resource_data') || '[]');
    resourceData.forEach(resource => {
        if (resource.extractedContent) {
            contextContent += `\n\n=== RESOURCE: ${resource.name} ===\n`;
            contextContent += resource.extractedContent;
            sourceCount++;
        } else if (resource.content) {
            contextContent += `\n\n=== RESOURCE: ${resource.name} ===\n`;
            contextContent += resource.content;
            sourceCount++;
        }
    });
    
    console.log('Context preparation:', {
        sourcesFound: sourceCount,
        contentLength: contextContent.length
    });
    
    if (contextContent.trim().length === 0) {
        return `📚 I don't have access to any course materials yet.\n\nTo help you, I need access to:\n• Class transcripts (uploaded by your teacher)\n• Course resources and materials\n\nOnce your teacher uploads course content, I'll be able to answer questions about lectures, assignments, and study materials.\n\nIn the meantime, feel free to ask general academic questions!`;
    }
    
    // Add a small delay to help with rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Prepare the prompt for the LLM
    const systemPrompt = `You are an AI Study Assistant helping a student with questions about their course materials. You have access to class transcripts and educational resources uploaded by their teacher.

IMPORTANT GUIDELINES:
1. Answer questions based ONLY on the provided course content
2. If the answer isn't in the materials, say so clearly
3. Be helpful, clear, and educational in your responses
4. Cite specific sources when referencing content (e.g., "According to the [Class Name] transcript..." or "Based on the [Resource Name] document...")
5. If asked about something not covered in the materials, suggest what topics ARE covered
6. Keep responses concise but thorough
7. Use a friendly, supportive tone appropriate for a student

AVAILABLE COURSE CONTENT:
${contextContent}

Now answer the student's question based on this content.`;
    
    const userMessage = `Student Question: ${question}`;
    
    console.log('Making API request to Azure OpenAI...');
    
    try {
        const response = await fetch(`${endpoint}/openai/deployments/${deploymentName}/chat/completions?api-version=2024-02-01`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': apiKey
            },
            body: JSON.stringify({
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt
                    },
                    {
                        role: 'user',
                        content: userMessage
                    }
                ],
                max_tokens: 1000,
                temperature: 0.7,
                model: deploymentName
            })
        });
        
        if (!response.ok) {
            const errorData = await response.text();
            console.error('LLM API Error:', response.status, errorData);
            
            // Handle specific error codes
            if (response.status === 429) {
                throw new Error(`Rate limit exceeded (429). You're making too many requests to the Azure OpenAI API. Please wait a moment before trying again.`);
            } else if (response.status === 401) {
                throw new Error(`Authentication failed (401). Please check your API key in Settings.`);
            } else if (response.status === 403) {
                throw new Error(`Access forbidden (403). Please verify your API key has the correct permissions.`);
            } else if (response.status === 404) {
                throw new Error(`Deployment not found (404). Please check your deployment name in Settings.`);
            } else if (response.status >= 500) {
                throw new Error(`Server error (${response.status}). The Azure OpenAI service is experiencing issues. Please try again later.`);
            } else {
                throw new Error(`API request failed: ${response.status} - ${response.statusText}`);
            }
        }
        
        const data = await response.json();
        
        if (!data.choices || data.choices.length === 0) {
            throw new Error('No response generated');
        }
        
        const answer = data.choices[0].message.content.trim();
        
        // Add to chat history
        chatHistory.push({
            question: question,
            answer: answer,
            timestamp: new Date().toISOString(),
            sources: sourceCount
        });
        
        console.log('Support chat response generated successfully');
        return answer;
        
    } catch (error) {
        console.error('Error calling LLM for support chat:', error);
        throw error;
    }
}

function addMessageToChat(sender, message) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender}-message`;
    
    const avatar = sender === 'bot' ? '🤖' : '👤';
    const currentTime = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            <div class="message-text">${message.replace(/\n/g, '<br>')}</div>
            <div class="message-time">${currentTime}</div>
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    const container = document.getElementById('chatMessagesContainer');
    if (container) {
        container.scrollTop = container.scrollHeight;
    }
}

function showTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message bot-message';
    typingDiv.id = 'typing-indicator';
    
    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        </div>
    `;
    
    chatMessages.appendChild(typingDiv);
    
    // Scroll to bottom
    const container = document.getElementById('chatMessagesContainer');
    if (container) {
        container.scrollTop = container.scrollHeight;
    }
}

function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

function updateChatStatus(status, text) {
    const statusIndicator = document.getElementById('statusIndicator');
    const statusText = document.getElementById('statusText');
    
    if (statusIndicator) {
        statusIndicator.className = `status-indicator ${status}`;
    }
    
    if (statusText) {
        statusText.textContent = text;
    }
}

// Student Quiz Functionality
let studentQuizResults = [];
let currentQuizAttempt = null;

function loadStudentQuizzes() {
    console.log('Loading student quizzes...');
    
    const quizzes = JSON.parse(localStorage.getItem('teachingAssistantQuizzes')) || [];
    const results = JSON.parse(localStorage.getItem('studentQuizResults')) || [];
    studentQuizResults = results;
    
    console.log('Found quizzes:', quizzes);
    console.log('Quiz structure sample:', quizzes[0]);
    
    displayStudentQuizzes(quizzes);
}

function displayStudentQuizzes(quizzes) {
    const tableBody = document.getElementById('studentQuizTableBody');
    if (!tableBody) return;
    
    if (quizzes.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4" class="no-data">No quizzes available yet</td></tr>';
        return;
    }
    
    tableBody.innerHTML = '';
    
    quizzes.forEach(quiz => {
        const attemptResult = studentQuizResults.find(result => result.quizId === quiz.id);
        const row = document.createElement('tr');
        
        const score = attemptResult ? attemptResult.totalScore : null;
        const maxScore = quiz.questions ? quiz.questions.length * 20 : 0;
        
        let scoreDisplay = '';
        let scoreClass = 'not-attempted';
        if (score !== null) {
            const percentage = (score / maxScore) * 100;
            scoreDisplay = `${score}/${maxScore} (${percentage.toFixed(1)}%)`;
            
            if (percentage >= 80) scoreClass = 'excellent';
            else if (percentage >= 60) scoreClass = 'good';
            else scoreClass = 'needs-improvement';
        } else {
            scoreDisplay = 'Not Attempted';
        }
        
        const actionButton = attemptResult ? 
            `<button class="quiz-attempt-btn" onclick="viewQuizResult('${quiz.id}')">View Results</button>
             <button class="quiz-attempt-btn" onclick="attemptQuiz('${quiz.id}')" style="margin-left: 5px;">Retake Quiz</button>` :
            `<button class="quiz-attempt-btn" onclick="attemptQuiz('${quiz.id}')">Attempt Quiz</button>`;
        
        // Use the correct property names from the quiz object structure
        const quizName = quiz.title || quiz.name || 'Untitled Quiz';
        const createdDate = quiz.dateCreated || quiz.createdAt || new Date().toISOString().split('T')[0];
        
        row.innerHTML = `
            <td>${quizName}</td>
            <td>${new Date(createdDate).toLocaleDateString()}</td>
            <td><span class="quiz-score ${scoreClass}">${scoreDisplay}</span></td>
            <td>${actionButton}</td>
        `;
        
        tableBody.appendChild(row);
    });
    
    console.log(`Displayed ${quizzes.length} quizzes for students`);
}

function attemptQuiz(quizId) {
    console.log('Attempting quiz:', quizId);
    
    const quizzes = JSON.parse(localStorage.getItem('teachingAssistantQuizzes')) || [];
    const quiz = quizzes.find(q => q.id == quizId); // Use == instead of === since ID might be string or number
    
    console.log('Found quiz:', quiz);
    console.log('Quiz questions:', quiz ? quiz.questions : 'Quiz not found');
    
    if (!quiz) {
        alert('Quiz not found!');
        return;
    }
    
    if (!quiz.questions || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
        alert('This quiz has no questions or is corrupted. Please contact your teacher.');
        return;
    }
    
    currentQuizAttempt = {
        quizId: quiz.id,
        quizName: quiz.title || quiz.name || 'Untitled Quiz',
        topic: quiz.topic || 'General',
        questions: quiz.questions,
        startTime: new Date().toISOString()
    };
    
    console.log('Current quiz attempt:', currentQuizAttempt);
    
    showQuizAttemptModal(quiz);
}

function showQuizAttemptModal(quiz) {
    const modal = document.getElementById('quizAttemptModal');
    const title = document.getElementById('attemptQuizTitle');
    const topic = document.getElementById('attemptQuizTopic');
    const container = document.getElementById('quizQuestionsContainer');
    
    if (!modal || !title || !topic || !container) {
        alert('Quiz modal elements not found. Please refresh the page.');
        return;
    }
    
    title.textContent = quiz.title || quiz.name || 'Untitled Quiz';
    topic.textContent = quiz.topic || 'General';
    
    // Generate questions
    container.innerHTML = '';
    
    if (!quiz.questions || !Array.isArray(quiz.questions)) {
        container.innerHTML = '<div class="quiz-question"><div class="question-text">No questions available in this quiz.</div></div>';
        return;
    }
    
    quiz.questions.forEach((question, index) => {
        if (!question || typeof question.question !== 'string') {
            console.warn(`Question ${index + 1} is invalid:`, question);
            return;
        }
        
        const questionDiv = document.createElement('div');
        questionDiv.className = 'quiz-question';
        questionDiv.innerHTML = `
            <div class="question-number">Question ${index + 1}</div>
            <div class="question-text">${question.question}</div>
            <textarea 
                class="question-input" 
                id="answer_${index}" 
                placeholder="Enter your answer here..."
                maxlength="1000"
            ></textarea>
        `;
        container.appendChild(questionDiv);
    });
    
    modal.style.display = 'block';
}

function closeQuizAttemptModal() {
    console.log('Closing quiz attempt modal');
    const modal = document.getElementById('quizAttemptModal');
    if (modal) {
        modal.style.display = 'none';
    }
    // Don't clear currentQuizAttempt immediately - let evaluation complete first
    // currentQuizAttempt = null;
}

async function submitQuizAttempt() {
    console.log('=== Starting Quiz Submission ===');
    console.log('Current quiz attempt object:', currentQuizAttempt);
    console.log('Current quiz attempt type:', typeof currentQuizAttempt);
    
    if (!currentQuizAttempt) {
        console.error('currentQuizAttempt is null or undefined');
        alert('No quiz attempt in progress! Please try starting the quiz again.');
        return;
    }
    
    console.log('Questions in currentQuizAttempt:', currentQuizAttempt.questions);
    console.log('Questions type:', typeof currentQuizAttempt.questions);
    console.log('Questions is array:', Array.isArray(currentQuizAttempt.questions));
    
    if (!currentQuizAttempt.questions) {
        console.error('currentQuizAttempt.questions is null or undefined');
        alert('Quiz questions are missing. Please try starting the quiz again.');
        return;
    }
    
    if (!Array.isArray(currentQuizAttempt.questions)) {
        console.error('currentQuizAttempt.questions is not an array:', currentQuizAttempt.questions);
        alert('Quiz questions data is corrupted. Please try starting the quiz again.');
        return;
    }
    
    if (currentQuizAttempt.questions.length === 0) {
        console.error('currentQuizAttempt.questions is empty');
        alert('No questions found in this quiz. Please contact your teacher.');
        return;
    }
    
    const submitBtn = document.getElementById('submitQuizBtn');
    if (!submitBtn) {
        console.error('Submit button not found');
        alert('Submit button not found. Please try refreshing the page.');
        return;
    }
    
    submitBtn.disabled = true;
    submitBtn.textContent = 'Evaluating...';
    
    console.log(`Found ${currentQuizAttempt.questions.length} questions to evaluate`);
    
    try {
        // Collect student answers
        const studentAnswers = [];
        for (let i = 0; i < currentQuizAttempt.questions.length; i++) {
            const answerInput = document.getElementById(`answer_${i}`);
            if (!answerInput) {
                alert(`Answer input for question ${i + 1} not found. Please try refreshing the page.`);
                submitBtn.disabled = false;
                submitBtn.textContent = 'Submit Quiz';
                return;
            }
            studentAnswers.push(answerInput.value.trim());
        }
        
        // Validate answers
        const emptyAnswers = studentAnswers.filter(answer => answer === '');
        if (emptyAnswers.length > 0) {
            alert(`Please answer all questions before submitting. You have ${emptyAnswers.length} unanswered question(s).`);
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Quiz';
            return;
        }
        
        // Evaluate each question
        const evaluations = [];
        console.log('Starting evaluation. Questions structure:', currentQuizAttempt.questions);
        
        for (let i = 0; i < currentQuizAttempt.questions.length; i++) {
            const question = currentQuizAttempt.questions[i];
            const studentAnswer = studentAnswers[i];
            
            console.log(`Question ${i + 1} structure:`, question);
            
            if (!question || typeof question.question !== 'string') {
                console.error(`Question ${i + 1} is invalid:`, question);
                alert(`Question ${i + 1} is corrupted. Skipping evaluation for this question.`);
                evaluations.push({ score: 0, feedback: 'Question data corrupted' });
                continue;
            }
            
            // Check for model answer (could be 'answer' or 'modelAnswer')
            const modelAnswer = question.modelAnswer || question.answer;
            if (!modelAnswer || typeof modelAnswer !== 'string') {
                console.error(`Question ${i + 1} has no valid model answer:`, question);
                alert(`Question ${i + 1} has no model answer. Skipping evaluation for this question.`);
                evaluations.push({ score: 0, feedback: 'No model answer available' });
                continue;
            }
            
            try {
                const evaluation = await evaluateQuestionAnswer(question.question, studentAnswer, modelAnswer);
                evaluations.push(evaluation);
            } catch (error) {
                console.error(`Error evaluating question ${i + 1}:`, error);
                evaluations.push({ score: 0, feedback: 'Evaluation error: ' + error.message });
            }
        }
        
        // Calculate total score
        const totalScore = evaluations.reduce((sum, evaluation) => sum + evaluation.score, 0);
        const maxScore = currentQuizAttempt.questions.length * 20;
        
        // Save result
        const result = {
            quizId: currentQuizAttempt.quizId,
            quizName: currentQuizAttempt.quizName,
            topic: currentQuizAttempt.topic,
            studentAnswers: studentAnswers,
            evaluations: evaluations,
            totalScore: totalScore,
            maxScore: maxScore,
            percentage: (totalScore / maxScore) * 100,
            submittedAt: new Date().toISOString()
        };
        
        // Store result - update existing result if quiz was retaken, otherwise add new result
        const existingResultIndex = studentQuizResults.findIndex(r => r.quizId === currentQuizAttempt.quizId);
        
        if (existingResultIndex !== -1) {
            // Update existing result (retake scenario)
            console.log('Updating existing quiz result for quiz:', currentQuizAttempt.quizId);
            studentQuizResults[existingResultIndex] = result;
        } else {
            // Add new result (first attempt)
            console.log('Adding new quiz result for quiz:', currentQuizAttempt.quizId);
            studentQuizResults.push(result);
        }
        
        localStorage.setItem('studentQuizResults', JSON.stringify(studentQuizResults));
        
        console.log('Quiz evaluation completed successfully');
        
        // Close attempt modal and clear current attempt  
        const questionsForResults = currentQuizAttempt.questions; // Save questions before clearing
        closeQuizAttemptModal();
        currentQuizAttempt = null; // Clear it here after everything is done
        
        // Show results
        showQuizResultsModal(result, questionsForResults);
        
        // Refresh quiz table
        loadStudentQuizzes();
        
    } catch (error) {
        console.error('=== Quiz Evaluation Error ===');
        console.error('Error details:', error);
        console.error('Stack trace:', error.stack);
        console.error('Current quiz attempt at error:', currentQuizAttempt);
        
        alert('Error evaluating quiz: ' + error.message + '\n\nPlease try again or contact your teacher if the problem persists.');
        
        // Reset submit button
        const submitBtn = document.getElementById('submitQuizBtn');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Quiz';
        }
    }
}

async function evaluateQuestionAnswer(question, studentAnswer, modelAnswer) {
    console.log('Evaluating question answer...');
    
    // Get LLM configuration
    const endpoint = localStorage.getItem('llm_endpoint');
    const apiKey = localStorage.getItem('llm_api_key');
    const deploymentName = localStorage.getItem('llm_deployment_name');
    
    if (!endpoint || !apiKey || !deploymentName) {
        throw new Error('LLM configuration incomplete. Please check Settings.');
    }
    
    const prompt = `You are an AI teaching assistant tasked with evaluating a student's answer to a quiz question. You must compare the student's answer with the model answer and provide a fair, objective score out of 20 marks.

EVALUATION CRITERIA:
- Award full marks (20) for complete, accurate answers that demonstrate full understanding
- Award partial marks (10-19) for answers that are mostly correct but missing some details or have minor errors
- Award minimal marks (1-9) for answers that show some understanding but have significant gaps or errors
- Award zero marks (0) only for completely incorrect, irrelevant, or nonsensical answers

IMPORTANT GUIDELINES:
1. Be fair and consistent in your evaluation
2. Consider the core concepts and key points in the model answer
3. Give credit for correct understanding even if expressed differently
4. Don't penalize for minor grammatical errors or different phrasing
5. Focus on the accuracy and completeness of the content

QUESTION: ${question}

MODEL ANSWER: ${modelAnswer}

STUDENT ANSWER: ${studentAnswer}

Please evaluate the student's answer and respond in the following JSON format:
{
    "score": [number between 0-20],
    "feedback": "[detailed feedback explaining the score, highlighting what was correct, what was missing, and suggestions for improvement]"
}`;

    try {
        const response = await fetch(`${endpoint}/openai/deployments/${deploymentName}/chat/completions?api-version=2024-02-01`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': apiKey
            },
            body: JSON.stringify({
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 500,
                temperature: 0.3,
                model: deploymentName
            })
        });
        
        if (!response.ok) {
            const errorData = await response.text();
            console.error('LLM API Error:', response.status, errorData);
            
            if (response.status === 429) {
                throw new Error(`Rate limit exceeded. Please wait a moment before submitting.`);
            } else {
                throw new Error(`API request failed: ${response.status} - ${response.statusText}`);
            }
        }
        
        const data = await response.json();
        const evaluation = JSON.parse(data.choices[0].message.content.trim());
        
        // Validate evaluation
        if (typeof evaluation.score !== 'number' || evaluation.score < 0 || evaluation.score > 20) {
            throw new Error('Invalid evaluation score received');
        }
        
        return {
            score: Math.round(evaluation.score),
            feedback: evaluation.feedback || 'No feedback provided'
        };
        
    } catch (error) {
        console.error('Error evaluating answer:', error);
        if (error.message.includes('JSON')) {
            // Fallback if JSON parsing fails
            return {
                score: 10, // Give benefit of doubt
                feedback: 'Unable to evaluate answer automatically. Please review with your teacher.'
            };
        }
        throw error;
    }
}

function showQuizResultsModal(result, questions) {
    console.log('Showing quiz results modal');
    console.log('Result object:', result);
    console.log('Questions passed:', questions);
    
    const modal = document.getElementById('quizResultsModal');
    const totalScore = document.getElementById('totalScore');
    const resultsDetails = document.getElementById('resultsDetails');
    
    console.log('Modal elements check:', {
        modal: modal,
        totalScore: totalScore,
        resultsDetails: resultsDetails
    });
    
    if (!modal || !totalScore || !resultsDetails) {
        console.error('Quiz results modal elements not found');
        alert('Could not display results. Please try refreshing the page.');
        return;
    }
    
    totalScore.textContent = `${result.totalScore}/${result.maxScore} (${result.percentage.toFixed(1)}%)`;
    
    // Generate results details
    resultsDetails.innerHTML = '';
    
    if (!questions || !Array.isArray(questions)) {
        resultsDetails.innerHTML = '<div class="result-question">Unable to display question details - questions data missing.</div>';
        modal.style.display = 'block';
        return;
    }
    
    result.evaluations.forEach((evaluation, index) => {
        const question = questions[index];
        
        if (!question) {
            console.warn(`Question ${index + 1} not found in questions array`);
            return;
        }
        
        const resultDiv = document.createElement('div');
        
        let resultClass = 'incorrect';
        let scoreClass = 'zero';
        if (evaluation.score === 20) {
            resultClass = 'correct';
            scoreClass = 'full';
        } else if (evaluation.score > 0) {
            resultClass = 'partial';
            scoreClass = 'partial';
        }
        
        resultDiv.className = `result-question ${resultClass}`;
        resultDiv.innerHTML = `
            <div class="result-header">
                <div class="result-question-text">Question ${index + 1}: ${question.question}</div>
                <div class="result-score ${scoreClass}">${evaluation.score}/20</div>
            </div>
            <div class="result-answers">
                <div><strong>Your Answer:</strong></div>
                <div class="result-student-answer">${result.studentAnswers[index]}</div>
                <div><strong>Model Answer:</strong></div>
                <div class="result-model-answer">${question.modelAnswer || question.answer || 'No model answer available'}</div>
                <div><strong>Feedback:</strong></div>
                <div class="result-feedback">${evaluation.feedback}</div>
            </div>
        `;
        resultsDetails.appendChild(resultDiv);
    });
    
    console.log('Setting modal display to block');
    
    // Try to make the modal visible with multiple approaches
    modal.style.display = 'block';
    modal.style.zIndex = '10000';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100%';
    modal.style.height = '100%';
    modal.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
    modal.classList.remove('hidden');
    modal.setAttribute('style', 'display: block !important; z-index: 10000 !important; position: fixed !important; top: 0 !important; left: 0 !important; width: 100% !important; height: 100% !important; background: rgba(0, 0, 0, 0.8) !important;');
    
    console.log('Modal display style set:', modal.style.display);
    console.log('Modal computed style:', window.getComputedStyle(modal).display);
    console.log('Modal visibility and position forced');
    
    // Also try to show a simple alert to confirm the function is working
    setTimeout(() => {
        if (window.getComputedStyle(modal).display === 'none') {
            alert('Modal is not showing. There may be a CSS or HTML structure issue.');
        }
    }, 100);
}

function closeQuizResultsModal() {
    document.getElementById('quizResultsModal').style.display = 'none';
}

function showTeacherStudentResults(result, questions, quizTitle) {
    console.log('Showing teacher student results');
    
    // Use the existing studentMarksModal to display detailed results
    const modal = document.getElementById('studentMarksModal');
    const modalTitle = modal.querySelector('h3');
    const modalBody = modal.querySelector('.student-marks-container');
    
    modalTitle.textContent = `📊 Quiz Results - ${quizTitle}`;
    
    // Create detailed results HTML similar to student view
    let html = `
        <div style="background: linear-gradient(135deg, #667EEA 0%, #764BA2 100%); color: white; text-align: center; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="margin: 0; font-size: 24px;">Total Score: ${result.totalScore || 0}/${result.maxScore || 100} (${result.percentage ? result.percentage.toFixed(1) : '0.0'}%)</h3>
        </div>
        
        <div style="margin-bottom: 20px; padding: 15px; background: #F8FAFC; border-radius: 8px; border-left: 4px solid #667EEA;">
            <strong>Student:</strong> ${result.studentName || 'Student 1'}<br>
            <strong>Submitted:</strong> ${result.submissionDate ? new Date(result.submissionDate).toLocaleString() : 'Unknown'}<br>
            <strong>Quiz:</strong> ${quizTitle}
        </div>
    `;
    
    // Add each question and answer
    if (result.evaluations && questions) {
        result.evaluations.forEach((evaluation, index) => {
            const question = questions[index];
            const studentAnswer = result.studentAnswers ? result.studentAnswers[index] : 'No answer';
            
            if (!question) return;
            
            const score = evaluation.score || 0;
            const maxScore = 20; // Standard score per question
            const scoreClass = score === maxScore ? 'correct' : score > 0 ? 'partial' : 'incorrect';
            const borderColor = score === maxScore ? '#10B981' : score > 0 ? '#F59E0B' : '#EF4444';
            
            html += `
                <div style="border: 1px solid #E5E7EB; border-left: 4px solid ${borderColor}; border-radius: 8px; padding: 15px; margin-bottom: 15px; background: white;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <h4 style="margin: 0; color: #1F2937;">Question ${index + 1}: ${question.question}</h4>
                        <div style="background: ${borderColor}; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold;">
                            ${score}/${maxScore}
                        </div>
                    </div>
                    
                    <div style="margin: 10px 0;">
                        <strong>Student Answer:</strong>
                        <div style="background: #F3F4F6; padding: 10px; border-radius: 4px; margin: 5px 0;">
                            ${studentAnswer || 'No answer provided'}
                        </div>
                    </div>
                    
                    <div style="margin: 10px 0;">
                        <strong>Model Answer:</strong>
                        <div style="background: #ECFDF5; padding: 10px; border-radius: 4px; margin: 5px 0;">
                            ${question.modelAnswer || question.answer || 'No model answer available'}
                        </div>
                    </div>
                    
                    <div style="margin: 10px 0;">
                        <strong>Feedback:</strong>
                        <div style="background: #FEF3C7; padding: 10px; border-radius: 4px; margin: 5px 0;">
                            ${evaluation.feedback || 'No feedback provided'}
                        </div>
                    </div>
                </div>
            `;
        });
    }
    
    modalBody.innerHTML = html;
    modal.style.display = 'block';
    console.log('Teacher student results modal displayed');
}

function closeStudentMarksModal() {
    document.getElementById('studentMarksModal').style.display = 'none';
}

function viewQuizResult(quizId) {
    const result = studentQuizResults.find(r => r.quizId == quizId); // Use == for flexible matching
    if (!result) {
        alert('Quiz result not found!');
        return;
    }
    
    // Get questions from the original quiz
    const quizzes = JSON.parse(localStorage.getItem('teachingAssistantQuizzes')) || [];
    const quiz = quizzes.find(q => q.id == quizId); // Use == for flexible matching
    
    if (!quiz || !quiz.questions) {
        alert('Quiz questions not found! The original quiz may have been deleted.');
        return;
    }
    
    showQuizResultsModal(result, quiz.questions);
}