cmake_minimum_required(VERSION 3.12)
project(vietqr_cpp LANGUAGES C CXX)

set(CMAKE_C_STANDARD 99)
set(CMAKE_C_STANDARD_REQUIRED ON)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include ../c/include)

add_library(vietqr_c_core STATIC ../c/src/vietqr.c)
target_include_directories(vietqr_c_core PUBLIC ../c/include)
set_target_properties(vietqr_c_core PROPERTIES LINKER_LANGUAGE C)

add_executable(vietqr_cpp_test tests/test_vietqr.cpp)
target_link_libraries(vietqr_cpp_test PRIVATE vietqr_c_core)

enable_testing()
add_test(NAME vietqr_cpp_test COMMAND vietqr_cpp_test)
