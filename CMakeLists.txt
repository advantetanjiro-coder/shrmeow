cmake_minimum_required(VERSION 3.16)
project(CSSQuestServer LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(css_quest_server
  cpp/main.cpp
)

if(WIN32)
  target_link_libraries(css_quest_server PRIVATE ws2_32)
  if(MINGW)
    target_link_options(css_quest_server PRIVATE -static -static-libgcc -static-libstdc++)
  endif()
endif()
