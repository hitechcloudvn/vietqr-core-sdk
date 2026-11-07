cmake_minimum_required(VERSION 3.12)
project(vietqr_cpp CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include ../c/include)

add_executable(vietqr_cpp_test tests/test_vietqr.cpp ../c/src/vietqr.c)

enable_testing()
add_test(NAME vietqr_cpp_test COMMAND vietqr_cpp_test)
