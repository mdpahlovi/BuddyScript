/*-----Custom JS Dark Mode For Feed01 ------*/
let darkMode = false
document.addEventListener('click', (e) => {
    const toggleMode = e.target.closest('._layout_swithing_btn_link')
    if (!toggleMode) return
    const layout = document.querySelector('._layout_main_wrapper')
    if (!layout) return
    darkMode = !darkMode
    if (darkMode) {
        layout.classList.add('_dark_wrapper')
    } else {
        layout.classList.remove('_dark_wrapper')
    }
})
/*-----Custom JS Dark Mode End For Feed01 ------*/

// Custom Dropdown for profile
let isDropShow = false
document.addEventListener('click', (e) => {
    const btn = e.target.closest('#_profile_drop_show_btn')
    if (!btn) return
    const profileDropdown = document.querySelector('#_prfoile_drop')
    if (!profileDropdown) return
    isDropShow = !isDropShow
    if (isDropShow) {
        profileDropdown.classList.add('show')
    } else {
        profileDropdown.classList.remove('show')
    }
})

// Custom Dropdown for timeline
let isDropTimelineShow = false
document.addEventListener('click', (e) => {
    const btn = e.target.closest('#_timeline_show_drop_btn')
    if (!btn) return
    const timelineDropdown = document.querySelector('#_timeline_drop')
    if (!timelineDropdown) return
    isDropTimelineShow = !isDropTimelineShow
    if (isDropTimelineShow) {
        timelineDropdown.classList.add('show')
    } else {
        timelineDropdown.classList.remove('show')
    }
})
